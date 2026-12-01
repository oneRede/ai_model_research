---
title: "循环 Transformer 作为可编程计算机"
sourceTitle: "Looped Transformers as Programmable Computers"
sourceUrl: "https://arxiv.org/abs/2301.13196"
requestedUrl: "https://arxiv.org/html/2301.13196v1"
sourceAuthor: "Angeliki Giannou、Shashank Rajput、Jy-yong Sohn、Kangwook Lee、Jason D. Lee、Dimitris Papailiopoulos"
author: "Angeliki Giannou、Shashank Rajput、Jy-yong Sohn、Kangwook Lee、Jason D. Lee、Dimitris Papailiopoulos（威斯康星大学麦迪逊分校 / 普林斯顿大学）"
sourcePublishedAt: "2023-01-30"
publishDate: "2023-01-30"
dateNote: "arXiv v1，2023-01-30"
type: "学术论文（构造性理论 / 表达能力证明）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-fetch 抓取 arXiv HTML v1 全文（Defuddle 导出）+ PDF 全文重建公式与算法 13 → baoyu-translate refined（分析 → 提示 → 全文逐译 → 逐类对账 → 评审 → 修订）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-01"
sourceFigureCount: 7
coverImage: "imgs/arxiv-2301-13196/fig1.png"
pipelineRunId: "20261201-arxiv-2301-13196"
pipelineSource: "translate/20261201-arxiv-2301-13196/works-ready/arxiv-2301-13196-translation.md"
tags:
  - 循环 Transformer
  - 图灵完备
  - 单指令集计算机
  - 可编程网络
  - 上下文学习
  - 注意力机制
  - 通用计算
---

# 循环 Transformer 作为可编程计算机

Angeliki Giannou（威斯康星大学麦迪逊分校）　 Shashank Rajput　 Jy-yong Sohn（威斯康星大学麦迪逊分校）　 Kangwook Lee（威斯康星大学麦迪逊分校）　 Jason D. Lee（普林斯顿大学）　 Dimitris Papailiopoulos（威斯康星大学麦迪逊分校）

###### 摘要

我们提出一个框架：用特定的权重对 Transformer 网络进行"编程"，再把它置于一个循环之中，就能把它当作通用计算机使用。我们的输入序列扮演穿孔卡片的角色，其中同时装着指令和供数据读写的内存。我们证明，常数数量的编码器层即可模拟基本的计算构件，包括嵌入的编辑操作、非线性函数、函数调用、程序计数器和条件分支。借助这些构件，我们模拟出一台小型指令集计算机。这使得我们可以把迭代算法映射为程序，交由一个循环执行的 13 层 Transformer 运行。我们展示了这个 Transformer 如何在输入的指导下模拟一台基础计算器、一个基础线性代数库，以及采用反向传播的上下文学习算法。我们的工作凸显了注意力机制的通用性，并表明即便是浅层 Transformer 也能执行完整的、通用的程序。

## 1 引言

Transformer（TF）已成为一大类机器学习任务的主流选择，在自然语言处理、计算机视觉等领域取得了最先进的结果 [^25] [^14] [^31] [^9]。它们成功的一个关键原因，是能够通过注意力捕捉 token 之间的高阶关系与长程依赖。这使得 TF 可以对上下文信息建模，从而在机器翻译、语言建模等任务上持续优于其他方法 [^25] [^13]。

拥有数十亿参数的语言模型，例如 GPT-3（175B 参数 [^3]）和 PaLM（540B 参数 [^5]），已在许多自然语言处理任务上达到最先进的性能。有意思的是，其中一些大语言模型（LLM）还能执行上下文学习：只凭一段简短的提示和少量示例，就能即时地适应并完成某项具体任务。上下文学习（ICL）的能力并不需要为此专门训练就会浮现，它让这些大模型无需更新权重即可高效地完成新任务。

令人惊讶的是，通过上下文学习，LLM 可以完成算法类任务并进行推理，[^20] [^29] [^15] [^28] [^33] [^7] [^6] 等多项工作都展示了这一点。例如，[^33] 表明，当提示中给出一套多位数加法算法和几个加法示例时，LLM 可以在没见过的样本上成功完成加法。这些结果提示，LLM 能在推理时对给定输入运用算法原则、执行预先指示的命令，就像把自然语言当作代码来解释一样。

已有构造性论证表明，只要深度足够，或者注意力层之间存在递归连接，Transformer 就可以模拟图灵机 [^22] [^23] [^27]。这说明 Transformer 网络有潜力精确地遵循由输入指定的算法指令。然而，这些构造更偏一般性，并没有告诉我们该如何造出能完成特定算法任务的 Transformer，也没有说明该如何编译用更高层编程语言写成的程序。

不过，更专门的设计可以让 TF 执行更高层的程序。例如，[^30] 的作者设计了一种计算模型和一门编程语言，把对带索引输入 token 的简单选择与聚合命令映射出来。用这门语言可以写出若干有意思的算法，如统计 token 数量、排序、构造直方图以及识别 Dyck-$k$ 语言。用受限访问序列处理语言（RASP，Restricted Access Sequence Processing Language）写成的程序随后可以被映射进 Transformer 网络，而这类网络的规模通常随程序的规模增长。

另一条研究路线展示了如何选择 Transformer 模型的权重，使其充当一种优化算法，即时地学习线性回归模型：在推理时拿到训练数据，就在内部完成一次隐式训练 [^1] [^26]。这类方法通常要求层数与学习算法的迭代次数成正比，而且只适用于少量损失函数与模型。

能够把 Transformer 模型编程以模拟图灵机的抽象计算、RASP 这类语言中的专用命令，以及上下文学习中的具体算法——这一切都凸显了 Transformer 网络作为多功能可编程计算机的潜力。我们的研究旨在探索这一前景，弄清注意力机制的机理如何支撑对一台受指令集架构启发的通用计算机的模拟。

#### 我们的贡献：

在本文中，我们证明：只要用特定权重把 Transformer 网络硬编码，并将之置于循环之中，它就能模拟复杂的算法与程序。我们的做法是对注意力进行逆向工程，用它模拟基本的计算构件，例如对输入序列的编辑操作、非线性函数、函数调用、程序计数器与条件分支。本文说明了一个简单的循环（或递归）把 Transformer 的输出序列接回其输入是多么重要——这样就不需要一个很深的模型。

为此，我们设计了一个 Transformer，它可以执行用某条广义单指令写成的程序。这条指令就是 SUBLEQ(A,B,C)，即 SUBtract and branch if Less-than or EQual to zero（相减，若小于或等于零则跳转）。SUBLEQ 是一种单指令语言，定义了一台单指令集计算机（OISC，读作"whisk"）。SUBLEQ 由 3 个内存地址操作数构成；执行时，它把内存地址 A 处的值从内存地址 B 处的值中减去，结果存入 B。若 B 中的结果小于或等于零，执行跳转到地址 C，否则继续执行下一条指令。用 SUBLEQ 语言写成的程序只用这一条命令，而这一条指令就足以定义一台通用计算机 [^18] [^10]。

借助这一框架，我们展示了在推理时模拟多种功能的能力，包括一台基础计算器、一个基础线性代数库（矩阵转置、乘法、求逆、幂迭代），以及一个在隐式全连接网络上实现反向传播的上下文学习算法。输入序列（也就是提示）扮演穿孔卡片：其中既有 Transformer 需要执行的、以指令形式给出的程序，也为存放和处理程序中用到的变量留出了空间。

我们构造了显式的 Transformer 来实现 SUBLEQ 类程序，所用的是更灵活的单指令，我们称之为 FLEQ，其形式为

$$
\begin{aligned}
&\texttt{mem}[c]=f_{m}(\texttt{mem}[a],\text{mem}[b])\\
&\texttt{if }\texttt{mem}[\text{flag}]\leq 0\\
&\quad\texttt{ goto}\text{ instruction }p
\end{aligned}
$$

其中 $f_{m}$ 可以从一组函数（矩阵乘法/非线性函数/多项式等）中选取，这些函数都可以硬编码进网络。能执行 FLEQ 程序的循环 Transformer，其深度不取决于程序的深度或代码行数，而只取决于实现单条 FLEQ 指令所需的深度，而后者是常数。这一点靠让 Transformer 在输入序列上循环运行来实现，与 CPU 的工作方式类似。

目前我们已能写出程序，让循环 Transformer 执行类 SUBLEQ 的程序（后文称之为 FLEQ，并证明它仍然图灵完备）。在说明具体做法之前，先给出一个明确的例子，展示我们要构造的 Transformer 架构。

这些程序所用的 Transformer 网络深度都不超过十三层，且这些模型的精确权重矩阵全部给出。下面的非正式定理概括了我们的主要发现：

![图 1](imgs/arxiv-2301-13196/fig1.png)

图 1：循环 Transformer 架构示意图。输入序列中存放指令、供数据读写的内存，以及存放中间结果的暂存区。输入经网络处理后，输出被用作新的输入，从而让网络迭代地更新一个隐式状态，完成复杂的计算。

###### 定理 1（非正式）.

存在一个层数少于 13 的循环 Transformer，它可以模拟一台通用计算机（见第 5 节）、一台基础计算器（见第 7 节）、数值线性代数方法（如近似矩阵求逆与幂迭代，见第 8 节），以及在神经网络上的上下文学习算法（如 SGD，见第 9 节）。

本文所构造的 Transformer 的精确规模另见表 1。

|  | 层数 | 头数 | 形式化陈述 |
| --- | --- | --- | --- |
| SUBLEQ | 9 | 2 | 引理 4 |
| 矩阵求逆 | 13 | 1 | 引理 12 |
| 幂迭代 | 13 | 1 | 引理 13 |
| SGD | 13 | 1 | 引理 15 |

表 1：成功模拟单指令集计算机（OISC）的功能、执行基本运算、运行数值线性代数算法，以及在神经网络上用随机梯度下降做上下文学习时，所需的循环 Transformer 规模。这些网络的宽度取决于所实现函数的复杂度，通常从 $O(\log(\textsf{length\_input})+\textsf{embedding\_dimension})$ 一直到实现任意损失函数做上下文学习时所需近似误差的多项式量级（最坏情况）。

我们的研究凸显了注意力机制的灵活性，也说明哪怕只有一个循环，也足以设计出能够模拟复杂迭代算法、执行通用程序的模型。它进一步表明 Transformer 模型有能力高效地完成复杂的数学与算法任务。可以设想，GPT-3 这样的现代 Transformer 在执行各种任务时，内部也用到了类似的子例程。从某种意义上说，当拿到上下文示例与指令时，这些模型或许具备唤起某项特定技能或算法的能力，就像一次函数调用。但这一假设应当谨慎对待，因为我们设计这些构造的方式与真实语言模型的训练方式毫无相似之处。

我们希望这项研究能推动更多关于注意力机制潜力、以及语言模型执行算法指令能力的研究。我们提出的设计可以帮助确定完成特定算法任务所需的最小 Transformer 网络规模。此外，我们希望这些发现能促成新的方法：借助针对特定算法任务的、更小的逆向工程 Transformer 网络，来增强已训练语言模型的能力。

## 2 先前工作

我们的工作受近来关于 Transformer 网络表达能力与其上下文学习能力的结果启发。

在 [^22] [^23] [^27] 中，作者们考察了 Transformer 的计算性质，确认它是图灵完备的，也就是能够模拟图灵机。这些构造通常需要高精度（乃至无限精度，[^27] 除外），以及注意力层之间的递归。在 [^32] 中，作者证明：只要有足够的宽度/深度，TF 就可以充当通用的序列到序列逼近器。

在 [^30] 中，作者为 Transformer 编码器提出了一种计算模型，其形式是一门名为受限访问序列处理语言（RASP）的领域特定语言。该模型把 TF 编码器的基本组件映射为简单的原语，给出了若干可被 Transformer 学会的任务示例，并分析了把一个任务编码进 Transformer 所需的最大头数与层数。

在一项相近的新工作中，[^16] 提出把 Transformer 网络当作可编程单元，并引入了基于 RASP 的编译器 Tracr。不过，[^30] [^19] [^16] 也讨论了该语言在表达力上的局限以及尚不清楚的图灵完备性。相比之下，我们的方法展示了 Transformer 网络作为通用计算机的潜力：它能够实现任意非线性函数，并模拟迭代的非线性算法。再者，我们的框架让 Transformer 的深度不必随其所执行代码的行数增长，从而能够实现迭代算法，拓展了应用的可能。

在 [^11] 中，作者证明标准 Transformer（例如 GPT-2）可以从头训练，以完成线性函数乃至两层神经网络等更复杂模型类的上下文学习，其表现可与任务专用的学习算法持平甚至更优。他们分析中一个有价值的要素是把语言完全排除在外，所有操作都在向量嵌入的层面进行。这提供了比以语言为输入更高的抽象层次，事实上也正是它让我们得以完成推导。

受上述实验工作启发，[^1] 的作者考察了这样一个假设：基于 TF 的上下文学习器在推理时会隐式地模拟标准学习算法。他们通过构造实现线性模型 SGD 的 Transformer 为该假设提供了证据，表明训练过的上下文学习器与这些算法算出的预测器十分接近。

类似地，[^26] 主张在自回归任务上训练 Transformer 与基于梯度的元学习表述密切相关。作者还给出一个硬编码权重构造，说明单个线性自注意力层所诱导的数据变换，与在回归损失上做梯度下降是等价的。他们在简单回归任务上训练线性注意力 TF 的实验表明，梯度下降学到的模型与 Transformer 学到的模型有耐人寻味的相似之处。

在 [^17] 中，作者在有限自动机的场景下检验了这样一个假设：TF 能用少于推理步数的层数完成算法推理。他们刻画了所谓"捷径解"：它能让浅层 Transformer 模型精确复现自动机在输入序列上的计算，并说明这类解可以经由常规训练方法学到。不出所料，该假设只对特定的一族自动机成立，因为捷径解若普遍存在，就意味着若干被广泛认为互不相等的复杂度类会塌缩。

另有一些实验研究以类似我们构造的方式在 Transformer 架构中使用递归，不过在我们的情形里只用一条递归链接，把 Transformer 的输出接回输入 [^12] [^24] [^8]。

## 3 预备知识

#### Transformer 架构。

我们的工作沿用此前研究（如 [^32] [^11] [^1] [^26]）的问题设定：输入序列由 $d$ 维嵌入向量构成，而不是 token。这样做简化了我们的结果而不损失一般性，因为总可以用一个嵌入层把 token 映射到所需的向量构造上。

每一层的输入是 ${\mathbf{X}}\in{\mathbb{R}}^{d\times n}$，它是 $n$ 个 token 序列的向量表示，其中每个 token 是一个 $d$ 维列向量。本文中"token"与"列"两个词可互换使用。

一个 Transformer 层输出 $f({\mathbf{X}})$，其中 $f$ 定义如下：

$$
\begin{aligned}
{\mathrm{Attn}}({{\mathbf{X}}}) &= {\mathbf{X}}+\sum_{i=1}^{H}{{\mathbf{V}}}^{i}{\mathbf{X}}\sigma_{\text{S}}({\mathbf{X}}^{\top}{{\mathbf{K}}}^{{i}\top}{{\mathbf{Q}}}^{i}{\mathbf{X}})\\
f({\mathbf{X}}) &= {\mathrm{Attn}}({\mathbf{X}})+{{\mathbf{W}}}_{2}{\textsf{ReLU}}({{\mathbf{W}}}_{1}{\mathrm{Attn}}({\mathbf{X}})+{{\mathbf{b}}}_{1}{\bm{1}}^{\top}_{n})+{{\mathbf{b}}}_{2}{\bm{1}}^{\top}_{n}
\end{aligned}
$$

其中 $\sigma_{\text{S}}$ 是对输入矩阵的各列施加的 softmax 函数，即

$$
[\sigma_{\text{S}}({\mathbf{X}},\lambda)]_{i,j}=\frac{e^{\lambda X_{i,j}}}{\sum_{k=1}^{n}e^{\lambda X_{k,j}}},
$$

其中 $\lambda\geq 0$ 是温度参数，${\textsf{ReLU}}(x)=x\cdot{1}_{x>0}$ 是 ReLU 激活，${\bm{1}}_{n}$ 是长度为 $n$ 的全 1 向量。我们把 ${{\mathbf{K}}},{{\mathbf{Q}}},{{\mathbf{V}}}$ 三个矩阵分别称为键（key）、查询（query）与值（value）矩阵<sup>1</sup>；权重矩阵上的上标 $i$ 表示它对应第 $i$ 个注意力头。沿用已有文献的写法，第一个式子（式 1a）表示注意力层。我们把注意力层与 ReLU 层的组合视为一个 Transformer 层。

#### 通过简单循环进行迭代计算。

以下几节中我们使用含多个 Transformer 层的 TF 网络。我们把这种多层 TF 的输出记作 $\mathsf{TF}({\mathbf{W}};{\mathbf{X}})$，其中 ${\mathbf{W}}$ 为简单起见指定义该多层 TF 所需的全部权重矩阵的集合。

**算法 1　循环 Transformer**

```
for i = 1 : T do
    X ← TF(W; X)
end for
```

我们以递归方式使用自己的构造，把输出作为输入序列送回，使网络通过一个简单的、类不动点的迭代完成迭代计算。这种递归 Transformer 与以往为 TF 网络引入递归的工作相似。我们把这类简单的递归 TF 称为循环 Transformer（Looped Transformer）。

把输出接回输入，类似于传统计算机处理机器码的方式：它一次执行一条指令，不停地读写内存中的数据。输入序列 ${\mathbf{X}}$ 中既有指令也有内存。就像 CPU 处理程序中的每一行代码那样，Transformer 网络处理输入序列的各个部分，完成复杂的计算。与 CPU 一样，TF 是一个自足的计算单元。这一过程中循环的使用，类似 CPU 以周期（cycle）方式运转。

虽然 TF 与 CPU 之间的类比很有意思，但两者在实现上也有许多差别。重要的是把这些差别记在心上，不要过度依赖这个类比。把 TF 用作计算单元所得的结果，并不需要该类比成立。

要用 TF 网络搭建计算盒子，关键在于把输入序列 ${\mathbf{X}}$ 组织好，把内存、类缓存的暂存区与命令分开。

#### 输入序列格式。

我们 Transformer 网络的输入具有如下抽象形式：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{ccc|ccc|ccc}&{\mathbf{S}}&&&{\mathbf{M}}&&&{\mathbf{C}}&\\
{{\mathbf{p}}}_{1}&\dots&{{\mathbf{p}}}_{s}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{s+m}&{{\mathbf{p}}}_{s+m+1}&\dots&{{\mathbf{p}}}_{n}\end{array},\right]
$$

其中 ${\mathbf{S}}$ 表示输入中充当"暂存区"的部分，${\mathbf{M}}$ 表示可读写的内存部分，${\mathbf{C}}$ 表示装有用户所给命令的部分。${{\mathbf{p}}}_{1},\dots,{{\mathbf{p}}}_{n}$ 是 $n$ 个列的位置编码，下一段将详细说明，它们被用作指向数据与指令的指针。我们的输入序列在结构上与 [^27] [^1] 相似，这两项工作同样使用暂存空间，并把输入数据单独放在一部分。

#### 暂存区。

暂存区是我们构造中的关键部件。所有计算的输入与输出都记录在这个中心位置。不妨把它看作 CPU 缓存内存的对应物。它是一块临时工作区，数据在其中被复制、变换与操作，以完成从简单算术到矩阵求逆这类复杂任务的各种运算。无论执行的是什么具体计算，运算所需的数据总是先从内存搬到暂存区，计算完成后再搬回内存。这让 TF 能在一个指定区域内完成必要的计算，与输入序列的其他部分隔开。

#### 内存。

我们构建的所有计算盒子都需要内存来执行特定动作。输入序列中的内存部分充当数据的存储位置。数据可以是标量、向量与矩阵等多种形式，并会经受各种操作的改造。需要计算时，数据先从内存复制到暂存区，在那里按需更新与变换；计算完成后，更新过的数据被送回并复制回内存，以备后续使用或引用。这样，内存就成为所有相关数据的中心仓库，可以按需访问与操作。

#### 命令。

我们的框架在 Transformer 网络内实现了一组命令；它们像一门低级编程语言那样，指导 Transformer 的内部运作。这些命令包括内存位置的指示符与运算指令，使 TF 能以连续而有条理的方式完成复杂的计算与任务。

## 4 搭建面向通用计算的 Transformer 模块

![图 2](imgs/arxiv-2301-13196/fig2.png)

图 2：用作构建模块、以实现一台小型指令集计算机的三个 Transformer 模块示意图。这些模块负责处理输入序列中的编辑（例如把一个块移动或复制到另一个块）、跟踪程序计数器，以及在满足指定条件时执行程序计数器的跳转。

要用 Transformer 网络搭建通用的计算盒子，需要专门的算块。这些算块将被组装起来，构成所需的最终功能。本节重点介绍 Transformer 层能够完成的几种操作，它们将成为搭建更复杂例行程序和算法的构建模块。这些操作被设计成可以互相配合，借助注意力完成多种任务的能力，例如产生近似的置换矩阵、通过 sigmoid 激活逼近一般函数。

以下几节中，我们聚焦于模拟通用计算机所需的基本组件，而把"注意力如何复现基于 sigmoid 的函数"的考察留到后续章节。

### 4.1 位置编码、程序计数器与数据指针

为了帮助 Transformer 定位每个 token 的位置，我们在 ${\mathbf{X}}$ 的每一列后面附加一个基于列索引的位置编码。这里与 [^27] 类似，位置编码取列索引的二进制表示，附加在每一列之后，以保持编码维度较低，即相对于序列长度是对数级的。这种使用位置编码的方式与"把位置编码加到输入序列的编码上"这一常见做法略有不同。不过在这里，把它们作为后缀附加在编码之后，可以让论证与构造更干净。

具体来说，索引为 $i$ 的 token/列，其编码是一个 $\log(n)$ 维的 $\pm 1$ 二进制向量 ${{\mathbf{p}}}_{i}\in{\pm 1}^{\log(n)}$，其中 $n$ 是输入序列的长度。采用整数 $i$ 的标准二进制表示，即 $i=\sum_{k=0}^{\log(n)-1}2^{k}\cdot b_{k}$，则当 $i$ 的二进制表示在第 $j$ 位为 $0$（即 $b_{j}=0$）时，位置编码向量 ${{\mathbf{p}}}_{i}$ 在第 $j$ 个索引处取 $-1$，否则取 $+1$。于是有 ${{\mathbf{p}}}_{i}^{T}{{\mathbf{p}}}_{i}=\log(n)$；而当 $i\neq j$ 时，由柯西–施瓦茨不等式，${{\mathbf{p}}}_{i}^{T}{{\mathbf{p}}}_{j}<|{{\mathbf{p}}}_{i}||{{\mathbf{p}}}_{j}|=\sqrt{\log(n)}\sqrt{\log(n)}=\log(n)$，因为 ${{\mathbf{p}}}_{i},{{\mathbf{p}}}_{j}$ 至少在一个坐标上不同。

在本文给出的应用中，Transformer 常常需要执行迭代算法或依次走过一串命令。为此我们使用一个程序计数器来遍历这些命令。计数器存有下一条命令所在位置的编码。此外，一条命令可以带有数据指针，指向该命令需要读写的数据位置。程序计数器与数据指针都使用上一段所述的同一套位置编码。用二进制向量作位置编码，可以方便地借助 Transformer 架构中的前馈 ReLU 层（式 1）把程序计数器加 1（或加上任意值）。这一点由下面的引理形式化给出，证明见引理 16。

###### 引理 1.

给定两个 $d$ 维二进制向量，它们表示两个非负整数，则存在一个带 ReLU 激活的单隐层前馈网络，隐层含 $8d$ 个激活、输出层含 $d$ 个神经元，只要两数之和小于 $2^{d+1}$，它就能输出二者之和的二进制向量表示。

我们的位置编码方案还可以用来指向特定的数据位置以进行读写，下一节将讨论这一点。做法是对程序计数器与数据指针使用同一套二进制向量作为位置编码。再者，这种指向特定数据位置的技术，使 Transformer 在所实现的算法或命令序列的执行过程中，能够有效地从数据中读、向数据中写。

### 4.2 read / write：在暂存区与数据/指令之间复制

![图 3](imgs/arxiv-2301-13196/fig3.png)

图 3：read 操作示意图。箭头表示命令块从输入中划给命令的部分被复制到暂存区。通常，一条指令就是另一组指针。位置编码与计数器用来追踪什么被复制到了哪里。

如前所述，暂存区是一块临时内存，用来存放计算所需的全部信息，包括把命令与数据复制进来、执行计算、再把结果写回内存。这一过程与 [^1] 中给出的复制/写入机制有相似之处。

下面的引理说明：程序计数器所指的命令，或当前命令中指定位置的数据，都可以被复制到暂存区以供后续计算。程序计数器的位置按惯例放在暂存区内容的正下方，但完全可以任意更改。在整个计算过程中把它固定在某处，有助于保持构造的良好组织。

###### 引理 2（read）.

一个仅有一层、一个头、宽度为 $O(\log n+d)$ 的 Transformer（其中 $d$ 是数据向量的维度，$n$ 是输入长度），可以把数据/命令向量从暂存区中的位置嵌入向量所指的输入位置读入暂存区。

###### 证明.

考虑一个简化输入：暂存区只有一列，而我们有位置编码（记作 ${{\mathbf{p}}}_{i}$）指向应当从中复制数据或命令的位置。此时我们要完成的操作如下：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{i}&\cdots\\
{\bm{v}}_{1}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right]\xrightarrow{}\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{i}&\cdots\\
{\bm{v}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right],
$$

它把数据/命令嵌入向量 ${\bm{v}}_{i}$ 从输入的内存/命令部分移动到暂存区。第一行存放待读取的数据，第二行存放写进暂存区的数据，第三行是程序计数器，第四行是位置编码，第五行用于临时存储，最后一行只是一个比特，表示该列是否属于暂存区。

我们使用如下键矩阵与查询矩阵：${{\mathbf{K}}}={{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\mathbf{I}}&{\mathbf{I}}&{\bm{0}}&0\end{bmatrix},$ 使得键与查询都等于 ${{\mathbf{K}}}{{\mathbf{X}}}={{\mathbf{Q}}}{{\mathbf{X}}}=\left[\begin{array}[]{ccccc}{{\mathbf{p}}}_{i}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\end{array}\right],$ 于是

$$
\begin{aligned}
({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}}
&=\left[\begin{array}[]{cccc}{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}&{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{2}&\dots\\
{{\mathbf{p}}}_{2}^{\top}{{\mathbf{p}}}_{i}&{{\mathbf{p}}}_{2}^{\top}{{\mathbf{p}}}_{2}&\dots\\
\vdots&\vdots&\vdots\\
{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}&{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{2}&\dots\\
\vdots&\vdots&\vdots\end{array}\right]
\end{aligned}
$$

回顾 ${{\mathbf{p}}}_{i}$ 是 $\log(n)$ 维的 $\pm 1$ 向量，满足 ${{\mathbf{p}}}_{i}^{T}{{\mathbf{p}}}_{i}=\log(n)$，且对 $j\neq i$ 有 ${{\mathbf{p}}}_{i}^{T}{{\mathbf{p}}}_{j}\leq\log(n)-1$。我们在附录中证明：若取温度 $\lambda\geq\log\frac{n^{3}}{\epsilon}$ 施加 softmax，则 $\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})$ 是一个形如下的 $n\times n$ 矩阵

$$
\begin{aligned}
&\begin{bmatrix}\frac{1}{2}&0&0&\cdots&\frac{1}{2}&\cdots&0\\
0&1&0&\cdots&0&\cdots&0\\
0&0&1&\cdots&0&\cdots&0\\
\vdots&\vdots&\vdots&\ddots&\vdots&\ddots&\vdots\\
\frac{1}{2}&0&0&\cdots&\frac{1}{2}&\cdots&0\\
\vdots&\vdots&\vdots&\ddots&\vdots&\ddots&\vdots\\
0&0&0&\cdots&0&\cdots&1\\
\end{bmatrix}+\epsilon{\mathbf{M}}=\begin{bmatrix}\frac{{\bm{e}}_{1}+{\bm{e}}_{i}}{2}&{\bm{e}}_{2}&{\bm{e}}_{3}&\cdots&\frac{{\bm{e}}_{1}+{\bm{e}}_{i}}{2}&\cdots\end{bmatrix}+\epsilon{\mathbf{M}},
\end{aligned}
$$

其中 ${\bm{e}}_{i}$ 是单位矩阵的第 $i$ 列，$\|{\mathbf{M}}\|\leq 1$，$\epsilon$ 的定义见附录 B。就证明而言，我们忽略误差项 $\epsilon{\mathbf{M}}$，因为只要提高温度就能把它任意减小（若用 hardmax 代替 softmax，甚至可以让它精确等于 $0$），总体上并不妨碍我们推出任意小的误差界。

接着，我们把输出矩阵与值矩阵设为

$$
{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\\
{\mathbf{I}}&{\mathbf{I}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&0\end{bmatrix}.
$$

于是该头的输出为

$$
{{\mathbf{X}}}+{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{i}&\cdots\\
{\bm{v}}_{1}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
\frac{{\bm{v}}_{1}+{\bm{v}}_{i}}{2}&{\bm{v}}_{2}&\cdots&\frac{{\bm{v}}_{1}+{\bm{v}}_{i}}{2}&\cdots\\
1&0&\dots&0&\dots\end{array}\right]
$$

上面每一列都具有如下形式：

$$
\begin{aligned}
\begin{bmatrix}{\bm{v}}_{\text{orig}}^{0}\\
{\bm{v}}_{\text{orig}}^{1}\\
{\bm{v}}_{\text{orig}}\\
{{\mathbf{p}}}^{(0)}\\
{{\mathbf{p}}}^{(1)}\\
{\bm{v}}_{\text{new}}\\
b\end{bmatrix},
\end{aligned}
$$

其中 ${\bm{v}}_{\text{orig}}^{(0)}$ 与 ${\bm{v}}_{\text{orig}}^{(1)}$ 是该列所含的原始值向量（位于顶部两个行块中），${{\mathbf{p}}}^{(0)}$ 与 ${{\mathbf{p}}}^{(1)}$ 是各列对应的嵌入，${\bm{v}}_{\text{new}}$ 是新值，$b$ 是表示该列是否属于暂存区的比特。

前馈层形如下式：

$$
\begin{aligned}
{\bm{v}}_{\text{orig}}^{(1)}
&:={\bm{v}}_{\text{orig}}^{(1)}+{\textsf{ReLU}}(C(b-1){\bm{1}}+2{\bm{v}}_{\text{new}}-2{\bm{v}}_{\text{orig}}^{(1)})-{\textsf{ReLU}}(C(b-1){\bm{1}}-2{\bm{v}}_{\text{new}}+2{\bm{v}}_{\text{orig}}^{(1)})\\
{\bm{v}}_{\text{new}}
&:={\bm{v}}_{\text{new}}-{\textsf{ReLU}}({\bm{v}}_{\text{new}})+{\textsf{ReLU}}(-{\bm{v}}_{\text{new}})={\bm{0}},
\end{aligned}
$$

其中 $C$ 是一个大的正常数。第一个式子执行的操作是：从 ${\bm{v}}_{\text{orig}}$ 中减去 ${\bm{v}}_{\text{new}}$，但仅当 $C(b-1){\bm{1}}$ 与 ${\bm{v}}_{\text{new}}$ 之和与差都为正时才执行，否则不做减法。第二个式子是在 ${\bm{v}}_{\text{new}}$ 被复制到 ${\bm{v}}_{\text{orig}}$ 之后把它重置为零，其中 ${\textsf{ReLU}}(-{\bm{v}}_{\text{new}})$ 是对 ${\bm{v}}_{\text{new}}$ 的相反数施加的线性整流单元（ReLU）。

可以验证，前馈层的输出即所需的结果

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{i}&\cdots\\
{\bm{v}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right].
$$

∎

下一条引理说明：存放在暂存区中的向量 ${\bm{v}}$ 可以被复制到内存中的指定位置，该位置由暂存区自身指定。这样，数据就可以从暂存区转移到内存中的特定位置，以便后续使用或存储。

![图 4](imgs/arxiv-2301-13196/fig4.png)

图 4：write 操作示意图。箭头表示数据块从暂存区被复制到输入中划给内存的指定位置。位置编码用来追踪目标位置，确保数据被写到正确的内存位置。

###### 引理 3（write）.

一个仅有单层、一个头、宽度为 $O(\log n+d)$ 的 Transformer 网络（其中 $d$ 是数据向量的维度，$n$ 是输入长度），可以把暂存区中存放的数据向量有效地写入输入中由暂存区内的位置编码向量所指定的具体位置。

###### 证明.

我们要实现如下操作

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{i}&\cdots\\
{\bm{v}}_{1}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right]\xrightarrow{}\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{1}&\cdots\\
{\bm{v}}_{1}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right],
$$

其构造与 read 的构造完全相同（见引理 2 的证明），只是前馈层输出的是下式：

$$
\begin{aligned}
{\bm{v}}_{\text{orig}}^{(0)}
&:={\bm{v}}_{\text{orig}}^{(0)}+{\textsf{ReLU}}(-Cb{\bm{1}}+2{\bm{v}}_{\text{new}}-2{\bm{v}}_{\text{orig}}^{(0)})+{\textsf{ReLU}}(-Cb{\bm{1}}-2{\bm{v}}_{\text{new}}+2{\bm{v}}_{\text{orig}}^{(0)})\\
{\bm{v}}_{\text{new}}
&:={\bm{v}}_{\text{new}}-{\textsf{ReLU}}({\bm{v}}_{\text{new}})+{\textsf{ReLU}}(-{\bm{v}}_{\text{new}})={\bm{0}},
\end{aligned}
$$

其中 $C$ 是一个大的正常数。第一个式子用暂存区中的向量 ${\bm{v}}_{\text{new}}$ 的值更新内存中向量 ${\bm{v}}_{\text{orig}}$ 的值。第二个式子把暂存区中的新向量重置为零。可以验证，前馈层的输出将是

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|cccc}{\bm{0}}&{\bm{v}}_{2}&\cdots&{\bm{v}}_{1}&\cdots\\
{\bm{v}}_{1}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
{\bm{0}}&{{\mathbf{p}}}_{2}&\cdots&{{\mathbf{p}}}_{i}&\cdots\\
{\bm{0}}&{\bm{0}}&\cdots&{\bm{0}}&\cdots\\
1&0&\dots&0&\dots\end{array}\right].
$$

∎

### 4.3 if ⟨条件⟩ then goto ⟨指令⟩：条件分支

本小节我们实现一条条件分支指令：它求值某个条件，若条件为真就把程序计数器设为指定位置，若为假就把程序计数器加 1。该命令的形式如下：if mem $[a]\leq 0$, then goto $i$，其中 mem $[a]$ 是输入序列内存部分某个位置上的值。这条命令包含两部分：求值不等式，以及据此修改程序计数器。

我们要做的第一件事是读取 mem $[a]$，如上一小节所述。随后求值该不等式。设"flag"是该不等式的真值。由于我们假设此类条件分支命令中 mem $[a]$ 存放的是一个整数，可以用下面的 ReLU 网络来计算 flag：

$$
\text{flag}=1-{\textsf{ReLU}}(\texttt{mem}[a])+{\textsf{ReLU}}(\texttt{mem}[a]-1).
$$

在第 5.1 节中，我们把 $\texttt{mem}[a]$ 视为含有整数 $\pm 1$ 二进制表示的向量。那里用补码约定表示负整数。设该向量为 $[b_{N}\;\dots\;b_{1}]$，其中 $b_{N}$ 是最高位、$b_{1}$ 是最低位。正如那一节所说明的，$b_{N}$ 的符号指示该整数是负还是非负（若 $b_{N}=+1$ 则为负数，否则非负）。因此，若 $b_{N}=+1$，或所有位都为 $-1$（即 $\texttt{mem}[a]$ 表示整数 0 的情形），则 flag 为 1。

$$
\text{flag}={\textsf{ReLU}}(b_{N})+{\textsf{ReLU}}\left(1+N-\sum_{i=1}^{N}b_{i}\right)
$$

设当前程序计数器为 ${{\mathbf{p}}}_{\texttt{PC}}$，它指向某条命令。于是，若 flag 为 $1$，我们希望程序计数器"跳转"为 ${{\mathbf{p}}}_{i}$；若 flag 为 $0$，程序计数器加一，即设为 ${{\mathbf{p}}}_{{\texttt{PC}}+1}$。

假定简化输入当前的暂存区如下

$$
\begin{bmatrix}*&*&\ldots&*&*\\
\mathrm{flag}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{\texttt{PC}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{i}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
\end{bmatrix},
$$

其中 "$*$" 是无紧要的值。自增后的指针 ${{\mathbf{p}}}_{{\texttt{PC}}+1}$ 可以用第 4.1 小节所述的指针自增操作、借助式 (1b) 的一层前馈层算出。于是，

$$
{{\mathbf{p}}}_{\text{next}}=2{\textsf{ReLU}}({{\mathbf{p}}}_{{\texttt{PC}}+1}-{\bm{1}}\mathrm{flag})+2{\textsf{ReLU}}({{\mathbf{p}}}_{i}-{\bm{1}}(1-\mathrm{flag}))-1,
$$

其中 ${\bm{1}}$ 是全 1 向量。注意，这一运算仅用式 (1b) 的前馈层即可实现。为了照顾残差连接，可以在上式里加上 $-{\textsf{ReLU}}({{\mathbf{p}}}_{\texttt{PC}})+{\textsf{ReLU}}(-{{\mathbf{p}}}_{\texttt{PC}})$。

因此，整个操作需要式 (1b) 的 3 个前馈层，也就是 2 个 Transformer 层。注意，为了确保 Transformer 的注意力层不修改输入，只需在式 (1a) 中把 ${{\mathbf{V}}}$ 矩阵置零即可。

## 5 模拟一台广义的单指令集计算机

### 5.1 一个 SUBLEQ Transformer

[^18] 表明，存在这样一条指令：任何计算机程序都可以被翻译成只由这条指令的实例组成的程序。SUBLEQ 就是这类指令的一个变体，它访问不同的寄存器或内存位置。SUBLEQ 的工作方式很简单：它访问内存中的两个寄存器，取二者内容之差并存回其中一个寄存器，然后若结果为负，就跳转到另一条预先指定的代码行，否则从当前代码行继续执行下一条指令<sup>2</sup>。为执行 SUBLEQ 程序而造的计算机称为单指令集计算机（One-Instruction Set Computer），它是一台通用计算机，即：只要有无穷内存，它就是图灵完备的。

**算法 2　SUBLEQ($a$, $b$, $c$)**

```
mem[b] = mem[b] - mem[a]
if mem[b] ≤ 0 then
    goto instruction c
else goto next instruction
end if
```

下面描述如何构造一个循环 Transformer，使其能够执行用这套特定指令写成的程序。该 Transformer 用输入的内存部分作为内存寄存器、用命令部分作为代码行/指令，来跟踪代码行、内存位置与程序计数器。暂存区用来记录每条指令涉及的加法与指针，过程中用到 read、write 与条件分支三种操作。

![图 5](imgs/arxiv-2301-13196/fig5.png)

图 5：实现 OISC 指令所需构建模块的图示。前两个模块把数据/命令搬到暂存区，第二、第三个模块执行减法并存储结果，最后一个模块执行 if goto 命令，从而完成整条指令。

###### 引理 4.

存在一种可以运行 SUBLEQ 程序的循环 Transformer 架构。该架构有九层、两个头，宽度为 $O(\log(n)+N)$，其中 $n$ 是输入序列的长度（与被模拟 OISC 所用程序的长度与内存成正比），$N$ 是用来存储每个整数的比特数。整数的取值范围设为 $[-2^{N-1}+1,2^{N-1}-1]$。

在给出构造之前，先有几点观察。

#### 循环为何重要。

在 Transformer 之外加一层循环至关重要，因为有了它，计算机才能跟踪程序计数器、按正确顺序执行指令。没有这层循环，Transformer 的规模就必须随代码行数增长，实现将变得不切实际。注意，运行一个 SUBLEQ 程序的总复杂度仍会随代码行数增长，考虑到关于函数电路深度的标准复杂性理论假设，这是意料之中的。但也请注意，循环 Transformer 本身的深度并不随程序的规模增长。

#### 能否避免宽度的对数级增长？

最后指出，Transformer 的宽度随程序长度与所用内存呈对数增长。这是我们位置编码的比特复杂度的副产物，若采用更高比特复杂度即可克服。

#### 以 OISC 为基础，走向更灵活的注意力计算机。

下面的构造描述了如何用 Transformer 架构实现一台完整可用的单指令集计算机（OISC）。内存存放整数，指令按顺序执行。这个构造的关键，是对注意力机制进行逆向工程以完成读写操作，并把 Transformer 架构的每一部分（包括前馈层）都用尽。这一实现为下一小节更通用的注意力计算机打下基础：在那里，两个内存内容相减可以被替换成一个一般函数，从而能够实现任意的迭代算法。

###### 引理证明.

看算法 2，注意每条指令只用 3 个索引 $a,b,$ 与 $c$ 即可指定。既然我们用索引的二进制表示来构成位置编码与指针，那么每个索引都可以用一个 $\log n$ 维向量表示。我们把每条指令表示为这些嵌入向量的简单拼接，得到一个 $3\log n$ 维向量：

$$
{{\mathbf{c}}}=\begin{bmatrix}{{\mathbf{p}}}_{a}\\
{{\mathbf{p}}}_{b}\\
{{\mathbf{p}}}_{c}\end{bmatrix}.
$$

于是输入具有如下形式：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
0_{n-1}&0_{n}\end{array}\right]
$$

（译者注：原文此处附图以彩色底纹标出各行块归属。本式按原文 PDF 第 6 页重排为纯文本矩阵，行块含义如下：第 1 行存放指令 ${{\mathbf{c}}}_{1},\dots,{{\mathbf{c}}}_{n-m-s}$ 与结束标记 ${{\mathbf{c}}}_{\texttt{EOF}}$；第 2 行存放内存 ${\mathbf{M}}$；第 3、4 行为暂存区的数据行；第 5 行是各列的位置编码；第 6 行是标记该列是否属于暂存区的比特。）

其中 ${{\mathbf{c}}}_{i}\in\mathbb{R}^{3\log(n)}$，${\mathbf{M}}\in\mathbb{R}^{N\times m}$，${{\mathbf{X}}}\in\mathbb{R}^{(8\log(n)+3N+1)\times n}$。前 $s$ 列构成暂存区，接下来的 $m$ 列构成内存部分，最后 $n-m-s$ 列存放指令。

程序计数器 ${{\mathbf{p}}}_{\texttt{PC}}$ 指向下一条待执行的指令，因此被初始化为第一条指令，即 ${{\mathbf{p}}}_{\texttt{PC}}:={{\mathbf{p}}}_{s+m+1}$。内存部分的内容是 $N$ 维 $\pm 1$ 二进制向量，表示对应的整数。我们采用补码约定来表示整数，具体如下。设表示某个整数的各位为 $b_{N},\dots,b_{1}$，其中 $b_{N}$ 是最高位。则

1. 若 $b_{N}=-1$，则该整数被视为正数，其值为 $\sum_{i=1}^{N-1}2^{i-1}\frac{b_{i}+1}{2}$。
2. 若 $b_{N}=+1$，则该整数被视为负数，其值为 $-2^{N-1}+\sum_{i=1}^{N-1}2^{i-1}\frac{b_{i}+1}{2}$。

#### 步骤 1 - 读取指令 ${{\mathbf{c}}}_{\texttt{PC}}$。

第一件事，是把暂存区中 ${{\mathbf{p}}}_{\texttt{PC}}$ 所指的指令读出并复制过来。当前指令位于列索引 PC 处，由当前程序计数器 ${{\mathbf{p}}}_{\texttt{PC}}$ 指向。该指令 ${{\mathbf{c}}}_{\texttt{PC}}$ 由三个指针构成，每个长度为 $\log n$。具体地，我们把位置 $(1:3\log(n),{\texttt{PC}})$ 上的元素复制到位置 $(3\log(n)+4:6\log(n)+3,1)$。这一步可以用第 4.2 节所述的 read 操作完成。于是，这一步之后输入如下：

$$
\begin{aligned}
{{\mathbf{X}}}
&=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{c}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
{1}&1_{2:s}&0_{s+1:s+m}&0_{s+m+1}&0_{s+m+2}&\ldots&0_{n-1}&0_{n}\end{array}\right]\\
&=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s-1}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{a}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{b}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{c}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
{1}&1_{2:s}&0_{s+1:s+m}&0_{s+m+1}&0_{s+m+2}&\ldots&0_{n-1}&0_{n}\end{array}\right]
\end{aligned}
$$

（译者注：原文此处两个矩阵的行数不一致——前一个含 8 行、后一个含 10 行，属原文排版瑕疵，照原样保留。）

这一步可以在一层内完成。

#### 步骤 2 - 读取指令所需的数据。

我们需要读出列 $a,b$ 所包含的数据。为此，对指针 ${{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b}$ 再次使用 read 操作。注意这一操作需要两个头，分别用于读取 $a$ 和 $b$。得到的输出序列如下

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s-1}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
\mathrm{mem}[a]&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
\mathrm{mem}[b]&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{a}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{b}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{c}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
{1}&1_{2:s}&0_{s+1:s+m}&0_{s+m+1}&0_{s+m+2}&\ldots&0_{n-1}&0_{n}\end{array}\right].
$$

这一步可以在一层内完成。

#### 步骤 3 - 执行减法。

用 ${\bm{x}}$ 表示输入 ${{\mathbf{X}}}$ 的一列。设它具有如下结构：

$$
{\bm{x}}=\begin{bmatrix}*\\
*\\
{\bm{b}}_{r}\\
{\bm{b}}_{s}\\
*\\
*\\
*\\
*\\
*\end{bmatrix},
$$

其中上方每个条目代表式 (11) 中矩阵 ${{\mathbf{X}}$ 对应位置的列元素。于是，对第一列有 ${\bm{b}}_{r}=\texttt{mem}[a],{\bm{b}}_{s}=\texttt{mem}[b]$，其余列则 ${\bm{b}}_{r}={\bm{b}}_{s}={\bm{0}}$。

因此，要完成 ${\bm{b}}_{s-r}$，我们先要算出 $-r$ 的二进制表示 ${\bm{b}}_{-r}$，再把它加到 ${\bm{b}}_{s}$ 上即可。计算 ${\bm{b}}_{-r}$（即 ${\bm{b}}_{r}$ 的补码），只需把 ${\bm{b}}_{r}$ 各位取反再加 1。$\pm 1$ 比特的取反用一个神经元即可完成，即 $b_{\text{flipped}}=2*{\textsf{ReLU}}(-b)-1$。加 1 则可以借助引理 16。因此，这些操作每一个都可用宽度 $O(N)$ 的 1 个 ReLU 层完成，故需要 2 个 Transformer 层来完成（这里把中间注意力层的值矩阵置为 ${\bm{0}}$，使其成为恒等映射）。最后还需要再多一个 ReLU 层，把 ${\bm{b}}_{s}$ 加到 ${\bm{b}}_{-r}$ 上，于是总共需要 3 个 Transformer 层。

其结果如下：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s-1}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
\mathrm{mem}[b]-\mathrm{mem}[a]&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{a}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{b}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{c}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
{1}&1_{2:s}&0_{s+1:s+m}&0_{s+m+1}&0_{s+m+2}&\ldots&0_{n-1}&0_{n}\end{array}\right]
$$

注意，由于这一步可以在上一步的前馈层中完成，因此并不需要额外的层。

#### 步骤 4 - 把结果写回内存。

把 $\mathrm{mem}[b]-\mathrm{mem}[a]$ 写回位置 $b$，可以借助指针 ${{\mathbf{p}}}_{b}$ 与相应的一组嵌入，套用第 4.2 节所述的 write 操作完成。这一操作需要一层。

#### 步骤 5 - 条件分支。

我们先用第 4.3 节所述的式 9 生成 flag：若 $\mathrm{mem}[b]-\mathrm{mem}[a]\leq 0$ 则为 $1$，否则为 $0$。这可以用 Transformer 的式 (1b) 完成。于是有

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|c|ccccc}{\bm{0}}&{\bm{0}}&{\bm{0}}&{{\mathbf{c}}}_{1}&{{\mathbf{c}}}_{2}&\ldots&{{\mathbf{c}}}_{n-m-s-1}&{{\mathbf{c}}}_{\texttt{EOF}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{M}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
\text{flag}&0&0&0&0&\ldots&0&0\\
{{\mathbf{p}}}_{a}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{b}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{c}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{{\texttt{PC}}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&\ldots&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:s}&{{\mathbf{p}}}_{s+1:s+m}&{{\mathbf{p}}}_{s+m+1}&{{\mathbf{p}}}_{s+m+2}&\ldots&{{\mathbf{p}}}_{n-1}&{{\mathbf{p}}}_{n}\\
0_{n-1}&0_{n}\end{array}\right]
$$

这一操作需要一层。

接下来，我们用第 4.3 节所述的构造，按 flag 的取值选择：是把当前程序计数器自增，还是跳转到命令 $c$。与第 4.3 节类似，这一步需要 2 个 Transformer 层。

#### 步骤 6 - 误差修正。

注意，上述某些步骤在读写时会引入误差，原因是我们用 softmax 而非 hardmax。只要提高 softmax 的温度，这个误差就可以任意小。在这一步，我们把误差压到零。注意 ${{\mathbf{X}}}$ 的所有元素只可能取 $\{-1,0,1\}$ 之一，外加如前所述的读写引入的加性误差。假设温度设得足够高，使误差至多为 $\epsilon<0.5$。那么，带噪声的比特 $b$ 可用下面的 ReLU 修正：

$$
\begin{aligned}
b_{\text{noiseless}}
&=\frac{1}{1-2\epsilon}({\textsf{ReLU}}(b+1-\epsilon)-{\textsf{ReLU}}(b+\epsilon))\\
&\quad+\frac{1}{1-2\epsilon}({\textsf{ReLU}}(b-\epsilon)-{\textsf{ReLU}}(b-1+\epsilon))-1.
\end{aligned}
$$

这一操作可以用单个 Transformer 层完成。

#### 步骤 7 - 程序终止。

特殊命令 ${{\mathbf{c}}}_{\texttt{EOF}}$ 用来向 Transformer 发出程序结束的信号。该命令由三个编码构成：${{\mathbf{p}}}_{s+1}$、${{\mathbf{p}}}_{s+2}$ 与 ${{\mathbf{p}}}_{n}$。第一个编码 ${{\mathbf{p}}}_{s+1}$ 指向内存的第一个条目，我们把它硬编码为数值 $0$。第二个编码 ${{\mathbf{p}}}_{s+2}$ 指向内存的第二个条目，硬编码为数值 $-1$。第三个编码 ${{\mathbf{p}}}_{n}$ 指向它自己，标志程序结束并阻止后续命令继续执行。因此，执行这条命令时，下一条命令的指针会再次指向这条命令本身。这就保证了 Transformer 保持在输入的最终状态。

- 为此，我们保证每个程序的最后一条指令都是 ${{\mathbf{c}}}_{\texttt{EOF}}$，并且 $\texttt{mem}[s+1]=0$、$\texttt{mem}[s+2]=-1$。
- 此时 $a=s+1$，$b=s+2$，$c=n$。
- 内存被更新为 $\mathrm{mem}[b]=\mathrm{mem}[b]-\mathrm{mem}[a]$。由于这里 $\mathrm{mem}[a]=0$，内存保持不变。
- 由于这里 $\mathrm{mem}[b]\leq 0$，分支恒为真，于是下一条指令的指针再次被设为指向 ${{\mathbf{c}}}_{\texttt{EOF}}$。

∎

### 5.2 FLEQ：一台更灵活的注意力计算机

本节引入 FLEQ——SUBLEQ 的一种推广，它定义的是一台更灵活的精简指令集计算机。这套扩展出来的指令集，建立在一个更高级的 SUBLEQ 版本之上：在同一个 Transformer 网络里就能实现多种函数。做法是把此前的 OISC 构造加以推广，让指令不只做寄存器相减，而是从 $M$ 个可由 Transformer 网络实现的预定义函数中任选一个。下文中，FLEQ 一词可互换地指这条指令、这门语言，以及它所定义的那台注意力计算机。

FLEQ 的设计允许生成比简单相减更一般的函数——矩阵乘法、开平方、激活函数等——从而能实现复杂精巧的算法。这不仅提高了系统的灵活性，也使得在保持相应程序长度的同时，实现非线性计算、线性代数计算，以及用于上下文学习的迭代优化算法成为可能。

###### 定义 1.

设 ${\mathcal{T}}_{i}$ 是形如式 (1) 的 Transformer 网络，层数为 $l_{i}$、头数为 $h_{i}$、维度为 $r$。若它实现函数 $f({\mathbf{A}},{\mathbf{B}})$，且输入输出序列的格式假定如下：${\mathbf{A}}\in{\mathbb{R}}^{d_{h}\times d_{w}}$ 放在前 $d$ 列（第 $1$ 至 $d$ 列）这一组中，${\mathbf{B}}\in{\mathbb{R}}^{d_{h}\times d_{w}}$ 放在第二组 $d$ 列（第 $d+1$ 至 $2d$ 列）中；输入经过这 $l_{i}$ 层之后，$f({\mathbf{A}},{\mathbf{B}})\in{\mathbb{R}}^{d_{h}\times d_{w}}$ 的输出存放在第三组 $d$ 列（第 $2d+1$ 至 $3d$ 列）中，其中 $d$ 是输入可能具有的最大尺寸，是由我们确定的常数；注意 $d_{h},d_{w}\leq d$。最后，该块的序列长度为 $s\geq 3d$。与 $d$ 一样，$s$ 也是预先确定的常数。我们把这样的网络称为"基于 Transformer 的函数块"。

参数 ${\mathbf{A}},{\mathbf{B}}$ 可以是标量、向量或矩阵，只要能放进一个 $d\times d$ 的矩阵即可。因此上述定义的约束极少，唯一的主要限制是输入与输出所在的位置。关于输入输出要求的更多细节将在本小节末尾说明。

###### 定理 2.

给定 $M$ 个基于 Transformer 的函数块 ${\mathcal{T}}_{1},\cdots,{\mathcal{T}}_{M}$，存在一个形如式 (1) 的 Transformer ${\mathcal{T}}$，其层数为 $9+\max\{l_{1},\cdots,l_{M}\}$、头数为 $\sum_{i=1}^{M}h_{i}$、维度为 $O(Md+\log n)$，使得把它递归地运行 $T$ 次，就能跑完任一程序的 $T$ 条指令，其中每条指令形如 $\texttt{FLEQ}(a,b,c,m,\text{flag},p,d_{h},d_{w})$，执行的是：

$$
\texttt{mem}[c]=f_{m}(\texttt{mem}[a],\texttt{mem}[b])\quad;\quad\text{if }\texttt{mem}[\text{flag}]\leq 0\text{ goto instruction }p
$$

这里 $n$ 是程序的总长度，并假设 $\texttt{mem}[\text{flag}]$ 是一个整数。参数 $d_{h},d_{w}$ 见下文注 1。

###### 注 1.

注意，Transformer ${\mathcal{T}}$ 含有 $M$ 个基于 Transformer 的函数块，每一块可能使用不同的输入参数。因此我们以 $d$ 表示定义 1 中每个参数 ${\mathbf{A}},{\mathbf{B}},{\mathbf{C}}$（分别存放在位置 $a,b,c$）所能具有的最大长度；这是一个全局常数，对我们能创建的每一个实例都固定不变。而 $d_{h},d_{w}$ 则指这些参数在 Transformer ${\mathcal{T}}$ 的某个具体实例中所能具有的最大维度；其余 $d-d_{w}$ 列与 $d-d_{h}$ 行被置零。

该定理的证明见附录 D。下面解释我们的一些设计选择。

#### 统一注意力计算机的执行周期。

在循环 Transformer 的每一轮迭代中，程序计数器会从输入中的指令集合里取出一条指令，随后该指令被复制到暂存区。根据要实现的函数不同，会选用不同的函数块位置，用来就地记录该函数的结果。结果算完后，再把它复制回指令中给出的指定内存位置。执行周期与上一节的单指令集计算机（OISC）类似，主要区别在于：对每条指令，我们可以从一个预先选定的函数列表中挑选函数，这些函数的输入可以是任意数组形式，如矩阵、向量与标量。

#### 输入序列的格式。

图 6 画出了我们循环 Transformer 的输入 ${{\mathbf{X}}}$，它能够执行以一系列 FLEQ 指令写成的程序。注意 ${\mathbf{X}}$ 被分成三个部分：暂存区、内存与指令。如图 6 左下角所示，我们为 Transformer 内部实现的 $M$ 个函数各划出一块专用的暂存区。例如，若我们有矩阵乘法与逐元素开平方两个函数，就各分配一个函数块。

![图 6](imgs/arxiv-2301-13196/fig6.png)

图 6：执行 FLEQ 命令时输入 ${\mathbf{X}}$ 的结构。

这种设计未必最高效，但我们的目标是展示循环 Transformer 的各种可能性。此外，由于在我们设想的应用中不同函数的数目通常很小，这种设计在规模上并不会显著增加。为每个预定义函数保留独立函数块是为了方便：这样可以分别处理各函数，无需担心结果可能相互重叠。我们认为只用单个函数块的设计也是可行的，但那会大幅增加 Transformer 构造其余部分的复杂度。

#### 指令格式。

定理 2 中的指令，本质上是以下两个组件的组合：对 $f_{m}$ 的函数调用，以及条件分支（if … goto …）。位于图 6 右上方的那条指令包含如下分量：

$$
\left[\begin{array}[]{c}{{\mathbf{p}}}_{a}\\
{{\mathbf{p}}}_{b}\\
{{\mathbf{p}}}_{c}\\
{{\mathbf{p}}}_{m}\\
{{\mathbf{p}}}_{\text{flag}}\\
{{\mathbf{p}}}_{p}\\
d_{h}\\
d_{w}\\
\end{array}\right]
$$

（译者注：原文此处用彩色底纹标出各分量的含义，对应关系为：${{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b}$ 是 $f_{m}$ 各参数的指针；${{\mathbf{p}}}_{c}$ 是写入结果的位置；${{\mathbf{p}}}_{m}$ 是函数块指针；${{\mathbf{p}}}_{\text{flag}}$ 是 flag 所在位置；${{\mathbf{p}}}_{p}$ 是下一条指令；$d_{h},d_{w}$ 是输入与输出的维度。）

式中每个位置编码向量的作用，都指向输入中存放指令所需相应分量的那块空间。具体地，${{\mathbf{p}}}_{a}$ 与 ${{\mathbf{p}}}_{b}$ 指向输入 $a$ 与 $b$ 所在的位置，${{\mathbf{p}}}_{c}$ 指向我们记录函数 $f_{m}$ 最终结果的位置。同样地，${{\mathbf{p}}}_{m}$ 指向暂存区中记录 $f_{m}$ 所需中间计算的那个函数块，${{\mathbf{p}}}_{\text{flag}}$ 指向我们用来检查是否非正的那个变量（其结果用于条件分支），${{\mathbf{p}}}_{p}$ 则指向当 ${{\mathbf{p}}}_{\text{flag}}$ 所指变量非正时要跳转到的代码行地址。

#### 执行一个函数；跳转到某条命令。

回顾一下，FLEQ 的前四个参数（$a,b,c,m$）以及最后两个参数（$d_{h},d_{w}$）与函数块的实现有关，而另外两个（$\text{flag},p$）与条件分支有关。由于一条指令的这两个组件互不重叠，可以各自独立使用。若设一个固定位置 $\text{flag}_{0}$ 使 $\texttt{mem}[\text{flag}_{0}]$ 恒为 $1$，我们就能使用更简单的命令 $\texttt{FLEQ}(a,b,c,m,\text{flag}_{0},p,d_{h},d_{w})$，它实现的是

$$
\texttt{mem}[c]=f_{m}(\texttt{mem}[a],\texttt{mem}[b]).
$$

进一步，若设一些在程序其他地方都不会用到、因而无关紧要的固定位置 $a_{0},b_{0},c_{0}$，我们就能使用更简单的命令 $\texttt{FLEQ}(a_{0},b_{0},c_{0},m,\text{flag},p,d_{h},d_{w})$，它实现的是

$$
\text{if }\texttt{mem}[\text{flag}]\leq 0\text{ goto instruction }p.
$$

据此可得如下推论：

###### 推论 1.

定理 2 给出的统一注意力计算机，可以运行每条指令都是下面两种简单指令之一的程序：

- $\texttt{mem}[c]=f_{m}(\texttt{mem}[a],\texttt{mem}[b])$
- $\text{if }\texttt{mem}[\text{flag}]\leq 0\text{ goto instruction }p$

#### 基于 Transformer 的函数块的格式。

回顾一下，如图 6 所示，每个函数块都位于输入 ${{\mathbf{X}}}$ 的左下部分。每个基于 Transformer 的函数块都按如下格式的输入工作：

- 输入的行数为 $r$，列数为 $s$ 且 $s\geq 3d$。这里的 $s$ 决定了任何基于 Transformer 的函数块需要操作的最大列数。$s$ 可能大于 $3d$，是因为某些块可能需要额外的暂存空间来完成一些计算。
- 函数块指定输入与输出的维度。设其为 $d_{h}\times d_{w}$，其中 $d_{h},d_{w}\leq d$。这些信息会作为 FLEQ 框架中调用该函数的那条指令的一部分，如式 (14) 所示。
- 设每个函数块有两个输入（${\mathbf{A}}\in{\mathbb{R}}^{d_{h}\times d_{w}}$ 与 ${\mathbf{B}}\in{\mathbb{R}}^{d_{h}\times d_{w}}$）和一个输出 $f({\mathbf{A}},{\mathbf{B}})={\mathbf{C}}\in{\mathbb{R}}^{d_{h}\times d_{w}}$。如式 (15) 所示，函数块被分成四部分：(1) 第一个输入 ${\mathbf{A}}$ 放在前 $d_{h}$ 行、前 $d_{w}$ 列；(2) 第二个输入 ${\mathbf{B}}$ 放在前 $d_{h}$ 行、第 $d+1:d+d_{w}$ 列；(3) 输出 $f({\mathbf{A}},{\mathbf{B}})={\mathbf{C}}$ 放在前 $d_{h}$ 行、第 $2d+1:2d+d_{w}$ 列；(4) 余下 $s-3d$ 列用作完成必要计算的暂存空间。注意未用到的列都被置零。
- 最后的 $r-d_{h}$ 行可以由基于 Transformer 的函数块任意使用，例如存放额外的位置编码。

我们把每个*基于 Transformer 的函数块*的输入格式放在式 (15) 中。该函数的第一个输入 ${\mathbf{A}}=[{\bm{z}}_{a}^{1},\cdots,{\bm{z}}_{a}^{d_{w}}]$ 经零填充后存放在前 $d$ 列。类似地，第二个输入 ${\mathbf{B}}=[{\bm{z}}_{b}^{1},\cdots,{\bm{z}}_{b}^{d_{w}}]$ 存放在随后的 $d$ 列。函数块的输出/结果 ${\mathbf{C}}=[{\bm{z}}_{c}^{1},\cdots,{\bm{z}}_{c}^{d_{w}}]$ 位于再往后的 $d$ 列，另外还有 $s-3d$ 个额外列可用作暂存区。

$$
\left[\begin{array}[]{cccc|cccc|cccc|cc}{\bm{z}}_{a}^{1}&\ldots&{\bm{z}}_{a}^{d_{w}}&{\bm{0}}&{\bm{z}}_{b}^{1}&\ldots&{\bm{z}}_{b}^{d_{w}}&{\bm{0}}&{\bm{z}}_{c}^{1}&\ldots&{\bm{z}}_{c}^{d_{w}}&{\bm{0}}&\ldots&{\bm{0}}\\
&\ldots&*&*&*&\ldots&*&*&*&\ldots&*&*&\ldots&*\end{array}\right]
$$

（译者注：原文用彩色底纹标出前三组各 $d$ 列的归属。本式按原文 PDF 第 22 页重排为纯文本，行块含义为：第 1 行依次是第一个输入 ${\mathbf{A}}$、第二个输入 ${\mathbf{B}}$、输出 ${\mathbf{C}}$ 与填充零；第 2 行留作该块内部使用。）

考虑我们想用一个向量 ${\mathbf{b}}\in\mathbb{R}^{d\times 1}$ 去乘一个矩阵 ${\mathbf{A}}\in\mathbb{R}^{d\times d}$ 的情形。得到的输出矩阵如下：

$$
\left[\begin{array}[]{c|cc|cc|c}{\mathbf{A}}&{\mathbf{b}}&{\bm{0}}&{\mathbf{A}}^{\top}{\mathbf{b}}&{\bm{0}}&{\bm{0}}\end{array}\right].
$$

#### 计算上的考量：我们需要全注意力吗？

在我们的构造中，每一层的计算复杂度取决于输入各部分各自需要关注多少个嵌入向量。通常这相当稀疏，因为只有少数几个向量需要全局注意力。在我们的具体构造中，只有暂存区内的列需要全局注意力。只关注这些列，就能把注意力机制的计算复杂度从 $O(n^{2}d)$ 降到 $O(nd)$，其中 $n$ 是输入序列的数目，$d$ 是嵌入向量的维度。

这一计算复杂度的降低，是靠把注意力机制限制在暂存区内的列上实现的，从而提高模型的整体效率。此外，由于计算复杂度随输入序列数目线性而非二次增长，我们得以把模型扩展到处理更长的输入序列。

## 6 统一模板形式下的函数

本节展示如何用 Transformer 实现各种非线性函数与基本线性代数运算。这些技术在后续各节构建迭代算法时至关重要。本节中每个基于 Transformer 的函数块，在输入/输出参数位置上都与我们的统一模板一致。需说明的是，每个基于 Transformer 的函数块都可能带有自己的位置编码，用于把输出转移到正确的位置或完成某些读写操作，这些都属于该块自身的设计。

### 6.1 在注意力机制内部编码非线性函数

我们构造的一个关键要素，是把各种函数编码进注意力机制。做法是迫使 softmax 充当 sigmoid 函数，并把多组系数存入查询与值权重矩阵。就我们所知，这是第一项表明注意力层可以模拟一般非线性函数的工作。它使我们能构造 sigmoid 的线性组合，并由输入中的一个指示向量来选取。我们的分析基于 [^2] 的结果，现列述如下。

###### 定义 2.

设 $\Gamma_{C,B}$ 为定义在有界域 $B$ 上的一族函数 $f:B\to\mathbb{R},B\subseteq\mathbb{R}^{d}$，它们可适当地延拓到 $\mathbb{R}^{d}$，且有 $C$ 有界的傅里叶积分，即
$\int\sup_{x\in B}|w\cdot x|\ F(dw)\leq C$ 成立，其中 $F(dw)$ 是傅里叶分布的幅值。

###### 定义 3.

给定 $\tau>0,C>0$ 与有界集 $B$，令

$$
G_{{\sigma},\tau}=\{\gamma{\sigma}(\tau({\mathbf{a}}^{T}{\mathbf{x}}+b)):\lvert\gamma\rvert\leq 2C,\lVert{\mathbf{a}}\rVert_{B}\leq 1,\lvert b\rvert\leq 1\}
$$

其中 $\lVert{\mathbf{a}}\rVert_{B}=\sup_{{\mathbf{x}}\in B}\{{\mathbf{x}}^{T}{\mathbf{a}}\}$，${\sigma}$ 是 sigmoid 函数，即 ${\sigma}(x)=\frac{1}{1+e^{-x}}$。

###### 定理 3（原文定理 3，出处引用缺失）.

每个 $f\in\Gamma_{C,B}$（满足 $f(0)=0$）都可以用 $f_{i}\in G_{{\sigma},\tau}$（$i=1,\ldots m$）的线性组合逼近。若 $\tau\geq m^{1/2}\ln m$，误差满足

$$
\left\lvert f({\mathbf{x}})-\sum_{i=1}^{m}f_{i}({\mathbf{x}})\right\rvert\leq O\left(\dfrac{1}{m^{{1/2}}}\right),\;{\mathbf{x}}\in B
$$

（译者注：原文标题写作 "Theorem 3 (Theorem 3 in )."，括注里的出处为空，照原样保留。）

要编码 $N$ 个不同的函数，我们用索引 $j\in[N]$，记 $c_{ji},{\mathbf{a}}_{ji}$ 为逼近这些函数的 sigmoid 系数，即

$$
f_{j}({\mathbf{x}})=\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})\text{ for }j=1,\ldots,N
$$

这里需说明，$\tau,b$ 两项可以并入 ${\mathbf{a}}_{ij}$：在 ${\mathbf{x}}$ 中添加一个恒为 $1$ 的额外系数，再把整体乘以 $\tau$ 即可。

现在我们可以给出用 Transformer 块逼近函数的引理，其格式与上一节的 FLEQ 设计保持一致。

###### 引理 5.

固定 $\epsilon>0$，考虑如下形式的输入

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|cc|cc}{\bm{e}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{array}\right].
$$

其中 $d$ 按上一节的 FLEQ 构造选取，$N$ 是我们编码的函数数目。${\bm{e}}={\mathbf{e}}_{j}\in\mathbb{R}^{N}$ 是指示我们要执行哪个函数的指示向量。则存在一个含 3 层、$m$ 个头、维度 $r=2\log(d)+d+1=O(d)$ 的基于 Transformer 的函数块，使得

$$
f({{\mathbf{X}}})=\left[\begin{array}[]{cc|cc|cc}*&*&*&*&\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})+\epsilon&*\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{array}\right]
$$

其中 $*$ 表示会在下游被忽略的无关值。这意味着任意函数 $g\in\Gamma_{C,B}$ 都可以被注意力层很好地逼近。

###### 注 2.

注意这种情况下我们不用任何额外的暂存空间，因此 $s=3d$；但若这个函数块要与另一个需要 $s>3d$ 暂存空间的块搭配使用，我们只需把引理 5 的输入零填充并忽略这些列即可。其余基于 Transformer 的函数块同理，此后不再赘述。

在表达式 $\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})$ 中，头数等于我们所需的项数。我们在附录中证明，实际上可以只用单个头、在 Transformer 架构的维度里编码这 $m$ 项（见推论 6）。选用哪种结果取决于具体设计，会影响所实现 Transformer 网络的精度与效率。

本引理的证明见 A.2 节。

### 6.2 通过线性化 softmax 实现矩阵转置与乘法

我们假定输入 ${{\mathbf{X}}}$ 中的 $d\times d$ 矩阵 ${\mathbf{A}}$ 由长度为 $d$ 的序列表示，这 $d$ 列各有 $d$ 行。这种表示的长处是适合矩阵乘法运算（下一小节将看到），而矩阵的向量化形式更适合做转置。我们正是这样实现转置的：先把矩阵 ${\mathbf{A}}$ 向量化，再用一个固定的列置换得到其转置的向量化版本。

###### 引理 6.

固定 $\epsilon>0$，考虑如下形式的输入

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|c|c|cc}{\mathbf{A}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{\mathbf{P}}_{1}^{\prime}&{\mathbf{P}}_{2}^{\prime}&{\mathbf{P}}_{3}^{\prime}&\dots&{\mathbf{P}}_{d}^{\prime}\end{array}\right].
$$

其中 ${\mathbf{A}}\in\mathbb{R}^{d\times d}$；则存在一个含 4 层、1 个头、维度 $r=2d+2\log d=O(d)$ 的基于 Transformer 的函数块，输出如下矩阵

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|c|c|cc}{\mathbf{A}}^{\prime}&{\mathbf{A}}^{\prime}&{\mathbf{A}}^{\prime}&\dots&{\mathbf{A}}^{\prime}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{\mathbf{P}}_{1}^{\prime}&{\mathbf{P}}_{2}^{\prime}&{\mathbf{P}}_{3}^{\prime}&\dots&{\mathbf{P}}_{d}^{\prime}\end{array}\right].
$$

其中 ${\mathbf{A}}^{\prime}={\mathbf{A}}^{\top}+\epsilon{\mathbf{M}}$，对某个 $\lVert{\mathbf{M}}\rVert\leq 1$。误差 $\epsilon$ 取决于温度 $\lambda$ 的选择，因为它是读写操作的副产物。

为了让矩阵乘法契合我们的统一模板，我们需要说明：以 ${\mathbf{A}}^{\top}{\mathbf{B}}$（其中 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$，$k,m,n<d$）为例，我们可以实现如下变换

$$
\left[\begin{array}[]{cc|cc|cc}{\mathbf{A}}&{\bm{0}}&{\mathbf{B}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}*&*&*&*&{\mathbf{A}}^{\top}{\mathbf{B}}&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]
$$

我们借助的思路是 softmax 的线性化，即：对某个大的常数 $C$，列向量 ${\bm{z}}=[{\bm{x}}\;,C]$ 满足

$$
\sigma_{\text{S}}({\bm{z}})=[{\bm{x}}+{\epsilon}\;,*]
$$

误差 ${\epsilon}$ 由常数 $C$ 控制。

###### 引理 7.

设 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$；则对任意 $\epsilon>0$，存在一个含 2 层、1 个头、维度 $r=O(d)$ 的基于 Transformer 的函数块，输出乘积 ${\mathbf{A}}^{\top}{\mathbf{B}}+{\epsilon}{\mathbf{M}}$，其中 $\lVert{\mathbf{M}}\rVert\leq 1$。

${\mathbf{B}}^{\top}{\mathbf{A}}$、${\mathbf{A}}^{\top}{\mathbf{A}}$ 与 ${\mathbf{B}}^{\top}{\mathbf{B}}$ 的实现都是上述引理的简单推论，后续各节我们会直接使用。A.2 节给出了实现矩阵转置/乘法时输入 ${{\mathbf{X}}}$ 的确切形式，以及相应引理的证明。

### 6.3 注意力相对全连接网络的优势

前面各节给出的函数与整体的"字典序"功能，其实也可以用全连接网络实现，因为它们同样是通用函数逼近器。然而，很容易说明基于注意力的网络与全连接网络之间存在深度上的分离。例如，要计算 $x$ 的多项式这类简单函数（如 $x^{2}$），需要深度与 $\log(1/\epsilon)$ 成正比的 ReLU 网络，其中 $\epsilon$ 是逼近精度，[^21] 中即有此结论。相比之下，我们已经展示了 $x^{2}$ 基本上用 $2$ 层就能实现。这个简单的深度分离论证凸显了在若干功能上，全连接网络需要随规模增长的深度，而基于注意力的网络只需常数深度。需要强调的是，这些构造虽易于证明其存在，真正构造出来却并不简单。本工作中我们给出了精确做到这一点的硬编码注意力层，使这些功能在实践中更容易实现。

## 7 一台基础计算器

我们说明 5.2 节引入的 FLEQ Transformer 可以用来搭建一台简单计算器。该 Transformer 由六个基于 Transformer 的函数块构成，分别实现加法、减法、乘法、百分比、除法与开平方。形式化的表述如下。

###### 定理 4.

存在一个含 $12$ 层、$m$ 个头、维度为 $O(\log n)$ 的 Transformer，它使用 5.2 节的统一注意力计算机框架实现一台计算器，可以完成加法、减法、乘法，以及求倒数、开平方与计算百分比。计算倒数与开平方时，操作数需分别落在 $[-e^{O(m)},-\tilde{\Omega}(\frac{1}{\sqrt{m}})]\cup[\tilde{\Omega}(\frac{1}{\sqrt{m}}),e^{O(m)}]$ 与 $[0,O(m^{2})]$ 范围内，返回结果的误差分别不超过 $O(1/\sqrt{m})$ 与 $O(1/m)$。这里 $n$ 是要执行的操作数目。

###### 注 3.

在证明该定理时，我们用引理 5 逼近开平方与求倒数。该引理以头数 $m$ 给出误差保证。我们在附录中证明推论 6，它给出等价的误差保证，但误差随 Transformer 的维度 $d$ 下降。视 Transformer 的设计选择，两个结果任选其一即可，计算器的误差保证也随之改变。

算法 3 展示了如何在我们的 FLEQ 框架中实现一台计算器。

**算法 3　执行基础计算器功能的示例程序。下面的算法计算 $\frac{\sqrt{1/(((a+b)-c)\cdot d)}}{100}$**

```
mem[p]=a, mem[q]=b, mem[r]=c, mem[s]=d.   ▷ 输入所在的位置。
mem[t]=f_add(mem[p], mem[q])              ▷ mem[t]=a+b.
mem[t]=f_sub(mem[t], mem[r])              ▷ mem[t]=(a+b)-c.
mem[t]=f_mul(mem[t], mem[s])              ▷ mem[t]=((a+b)-c)*d.
mem[t]=f_inv(mem[t])                      ▷ mem[t]=1/((a+b)-c)*d.
mem[t]=f_sqrt(mem[t])                     ▷ mem[t]=sqrt(1/((a+b)-c)*d).
mem[t]=f_perc(mem[t])                     ▷ mem[t]=sqrt(1/((a+b)-c)*d)/100.
```

（译者注：原文这几条伪代码里，`1/((a+b)-c)*d` 与 `sqrt(...)/100` 的乘除顺序照原样保留，未按 LaTeX 标题中的 $\frac{\sqrt{1/(((a+b)\cdot d)}}{100}$ 形式"订正"。）

看这个算法便知，要证明上面的定理，只需用定义 1 中的基于 Transformer 的函数块实现这 6 个函数（加、减、乘、求倒数、开平方、百分比）。我们先给出两条引理，它们的证明方式与 5.1 节构造 OISC Transformer 时类似，都是构造做加法和做减法的 Transformer。

###### 引理 8（addition）.

存在一个含 3 层、1 个头、维度为 $O(1)$ 的基于 Transformer 的函数块，可以完成 $f(a,b)=a+b$。

###### 证明.

考虑形如式 (15) 的输入

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cc|cc|cc}a&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{{\mathbf{p}}}_{2:d}&{{\mathbf{p}}}_{d+1}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
1&{\bm{0}}&0&{\bm{0}}&0&{\bm{0}}\end{array}\right]
$$

我们可以执行如下变换

$$
\begin{aligned}
&\left[\begin{array}[]{cc|cc|cc}a&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\\
&\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}a&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
a&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\\
&\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}a&{\bm{0}}&0&{\bm{0}}&0&{\bm{0}}\\
0&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\\
&\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}a+b&{\bm{0}}&0&{\bm{0}}&0&{\bm{0}}\\
0&{\bm{0}}&0&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\\
&\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}a+b&{\bm{0}}&0&{\bm{0}}&a+b&{\bm{0}}\\
0&{\bm{0}}&b&{\bm{0}}&0&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]
\end{aligned}
$$

第一、第二步各用一个前馈层实现，第三步用 4.2 节的构造实现。我们略去了最后三行，因为期间不改动它们，它们只在最后一步用到。∎

###### 引理 9（subtraction）.

存在一个含 3 层、1 个头、维度为 $O(1)$ 的基于 Transformer 的函数块，可以完成 $f(a,b)=a-b$。

本引理的证明与上一条完全相同。此外，借助引理 7 的理论，我们可以得到如下推论：

###### 推论 2（multiplication）.

存在一个含 2 层、1 个头、维度为 $O(d)$ 的基于 Transformer 的函数块，可以完成 $f(a,b)=ab$。

###### 推论 3（percentage）.

存在一个含 2 层、1 个头、维度为 $O(1)$ 的基于 Transformer 的函数块，可以完成 $f(a)=a/100=a*0.01$。

为实现求倒数，我们引入下面的引理。

###### 引理 10.

给定 $\epsilon,\delta\in[0,1]$ 与 $C\geq 1$，存在形如 $f(x)=\sum_{i=1}^{m}c_{i}{\sigma}(w_{i}x+b_{i}),$ 的函数 $f$（其中 ${\sigma}$ 是 sigmoid 函数），使得

$$
\forall x\in\left[\delta,C\right],\left|f(x)-\frac{1}{x}\right|\leq\epsilon,
$$

只要 $d=\Omega\left(\frac{\log(1/(\epsilon\delta))}{\epsilon\delta}+\log C\right)$。

把这条引理与引理 5 的结果结合起来，可得如下推论：

###### 推论 4（inversion）.

存在一个含 3 层、$m$ 个头的基于 Transformer 的函数块，可以完成 $f(a)=\frac{1}{a}$，对一切 $a\in[\tilde{\Omega}(\frac{1}{\sqrt{m}}),\tilde{O}(e^{m})]$ 误差不超过 $\tilde{O}(\frac{1}{\sqrt{m}})$。

注意，利用推论 2（乘法）与推论 4（求倒数），除法操作也可以实现。接下来，我们说明开平方的实现方式。

###### 引理 11.

给定 $\epsilon\in[0,1]$ 与 $C\geq 1$，存在形如 $f(x)=\sum_{i=1}^{m}c_{i}{\sigma}(w_{i}x+b_{i}),$ 的函数 $f$（其中 ${\sigma}$ 是 sigmoid 函数），使得

$$
\forall x\in[0,C],\left|f(x)-\sqrt{x}\right|\leq\epsilon,
$$

只要 $m=\Omega\left(\frac{\sqrt{C}}{\epsilon}\right)$。

把这条引理与引理 5 的结果结合起来，可得如下推论：

###### 推论 5（sqrt）.

存在一个含 3 层、$m$ 个头的基于 Transformer 的函数块，可以完成 $f(a)=\sqrt{a}$，对一切 $a\in[0,O(m^{2})]$ 误差不超过 $O(1/m)$。

$f:x\to\frac{1}{x}$（求倒数）与 $f:x\to\sqrt{x}$（开平方）这两个函数既可被 sigmoid 之和逼近，就能通过引理 5 直接编码成标准的基于 Transformer 的函数块形式。

#### 我们的计算器还能实现哪些函数？

我们的构造已纳入计算器中一些最常用的运算，但可以扩展以包含更多运算，例如代数函数与三角函数。在我们的 Transformer 架构中实现这些函数时，通常有两种选择。一种是用 sigmoid 逼近目标函数 $f(x)$。另一种是使用迭代数值算法，由前一次输出 $y$ 算出下一次输出 $y$，目标是最小化计算结果与目标函数 $f(x)$ 之间的差距。这类算法形如 $y_{k+1}=g(y_{k})$，其中 $g$ 通常是代数函数。当计算结果与目标函数之差小于或等于某个容差 $\epsilon$ 时，即达到所需精度。

## 8 线性代数

在第 6 节中，我们展示了如何把矩阵转置与矩阵乘法实现为基于 Transformer 的函数块。借助这些实现，我们接下来执行两个迭代算法：用牛顿–拉弗森方法求逆矩阵，以及用幂迭代法求最大特征值对应的特征向量。

#### 用 Transformer 做线性代数

在 [^4] 的研究中，作者用基于 Transformer 的架构实现了一些标准的矩阵运算。他们提出了四种不同的编码方案，应用在从矩阵乘法到特征值分解的九种运算上。我们发现 [^4] 中网络的规模与我们的相当。

作为例子，我们比较一下在转置一个 $30\times 30$ 矩阵的任务上，我们与 [^4] 所需的网络规模：我们的构造使用 1 层、1 个头、宽度 168 的 Transformer，而 [^4] 中的 Transformer 是 1 层、8 个头、宽度 256。注意这里给出的层数、头数与宽度看似与引理 6 不符；不过，引理 6 的证明里我们先对矩阵做向量化（$1$ 层），再用引理 3 实现固定置换（$1$ 层），最后又用 $2$ 层把矩阵恢复成原来的表示。如果像 [^4] 那样，矩阵是以转置后的形式给定的，那么我们只需一层和两套编码就能完成固定置换。由于矩阵的最大尺寸是 $30\times 30$，序列长度为 $n=30^{2}$，于是每套编码的规模为 $10$，得到一个宽度为 $2\cdot 10+1=21$ 的输入。由于引理 16 中做二进制向量相加的 ReLU 层宽度是输入的八倍，总宽度因而为 $168$。

未来工作中，我们打算把这些构造实现出来，并评估其中的误差如何依赖于引理 7 证明里所用的常数与引理 2 中的温度。

#### 矩阵求逆。

我们可以用统一注意力计算机，借助矩阵乘法函数与减法函数写出一段求矩阵逆的程序。做法是在我们的统一框架里实现牛顿法求矩阵逆。该算法的伪代码如下：

**算法 4　用牛顿法求矩阵逆、迭代 $T$ 次的伪代码。**

```
X_{-T} = ε A
for i = -T, …, 0 do
    X_{i+1} = X_i (2I - A X_i)
end for
```

###### 引理 12.

考虑矩阵 ${\mathbf{A}}\in\mathbb{R}^{d\times d}$，则对任意 ${\epsilon}>0$，存在一个 13 层、1 个头、维度 $r=O(d)$ 的 Transformer，它模拟算法 4，输出 ${\mathbf{X}}^{(\text{transf})}_{1}$ 满足 $\lVert{\mathbf{X}}^{(\text{transf})}_{1}-{\mathbf{X}}_{1}\rVert\leq{\epsilon}$。

###### 证明.

本引理的证明就是下面用 FLEQ 指令给出的程序（算法 5）。设 $f_{\text{mul}}$、$f_{\text{sub}}$ 与 $f_{\text{transp}}$ 分别是实现乘法、减法与转置的函数。那么下面的程序就运行牛顿法求矩阵逆。

**算法 5　用我们的统一注意力计算机计算近似逆的程序**

```
mem[a] = A.                                        ▷ 输入所在的位置。
mem[p] = 2I, mem[x] = εI, mem[y] = 0, mem[q] = -1. ▷ 常量。
mem[t] = -T.                                       ▷ 迭代计数器，i 初始化为 i := -T。
mem[x] = f_mul(mem[x], mem[a]).                    ▷ 初始化结果，X_{-T} := εA。
mem[a] = f_transp(mem[a], mem[y]).                 ▷ 转置 A。
mem[y] = f_mul(mem[a], mem[x]).                    ▷ 牛顿法第一步，Y := A X_i
mem[y] = f_sub(mem[p], mem[y]).                    ▷ 牛顿法第二步，Y := 2I - Y
mem[y] = f_transp(mem[y], mem[q]).                 ▷ 转置 Y。
mem[x] = f_mul(mem[x], mem[y]).                    ▷ 更新结果，X_{i+1} := X_i Y
mem[t] = f_sub(mem[t], mem[q]).                    ▷ 计数器自增，i := i + 1。
if mem[t] ≤ 0 goto instruction 3.                  ▷ 只要 i ≤ 0 就继续回跳。
EOF.                                               ▷ 文件结束命令。
```

#### 幂迭代。

幂迭代算法（算法 6）用于求可对角化矩阵的主特征值（即绝对值最大的那个）及其对应特征向量。该算法从一个近似的初始特征向量出发，线性收敛到主特征值对应的特征向量；其伪代码如下。

**算法 6　幂迭代**

```
Input: A, T
Initialize b_0 = 1
for k = 0, …, T-1 do
    b_{k+1} = A b_k
end for
b = b_T / ‖b_T‖
```

上面算法的最后一步需要用 ${\mathbf{b}}_{T}$ 的范数做归一化。虽然可以借助矩阵乘法函数块轻松而精确地算出 $\|{\mathbf{b}}_{T}\|^{2}$（因为 $\|{\mathbf{b}}_{T}\|^{2}={\mathbf{b}}_{T}^{\top}{\mathbf{b}}_{T}$），但再用第 7 节的函数块计算范数并求倒数会引入误差。因此，我们改用下面这个二次收敛的牛顿法。

**算法 7　用牛顿法计算逆平方根 $1/\sqrt{S}$**

```
Input: S
Initialize x_0 = 1
for k = 0, …, T do
    x_{k+1} = x_k (3/2 - (S/2) x_k^2)
end for
```

###### 引理 13.

考虑矩阵 ${\mathbf{A}}\in\mathbb{R}^{d\times d}$，则对任意 ${\epsilon}>0$，存在一个 $13$ 层、1 个头、维度 $r=O(d)$ 的 Transformer，它模拟算法 6 迭代 $T=O(\log 1/\epsilon)$ 次，输出 ${\mathbf{b}}_{T+1}^{(\text{transf})}$ 满足 $\lVert{\mathbf{b}}_{T+1}^{(\text{transf})}-{\mathbf{b}}_{T+1}\rVert\leq{\epsilon}$。

###### 证明.

证明就是把算法 6 与算法 7 伪代码的每一步，翻译成我们统一框架中的命令。

**算法 8　用我们的统一注意力计算机模拟幂迭代的程序**

```
mem[a] = A, mem[b] = 1, mem[inv_norm] = 1.        ▷ 矩阵位置与初始化。
mem[q] = 1, mem[p] = 0, mem[r] = 0.5, mem[s] = 1.5 ▷ 常量。
mem[t_1] = mem[t_2] = -T + 1,
mem[a] = f_transp(mem[a], mem[p]).                ▷ 转置 A。
mem[b] = f_mul(mem[a], mem[b]).                   ▷ 内积：A b_k。
mem[t] = f_add(mem[t_1], mem[q]).                 ▷ 计数器自增，i := i + 1。
if mem[t_1] ≤ 0 goto instruction 2.               ▷ 只要 i ≤ 0 就继续回跳。
mem[norm_square] = f_mul(mem[b], mem[b]).         ▷ 计算 ‖b_T‖²。
算法 7 的代码开始。
mem[y] = f_mul(mem[inv_norm], mem[inv_norm]).     ▷ 计算 x_k²。
mem[y] = f_mul(mem[norm_square], mem[y]).         ▷ 计算 S x_k²。
mem[y] = f_mul(mem[r], mem[y]).                   ▷ 计算 S x_k²/2。
mem[y] = f_sub(mem[s], mem[y]).                   ▷ 计算 (3 - S x_k²)/2。
mem[inv_norm] = f_mul(mem[inv_norm], mem[y]).     ▷ 更新 x_{k+1} := x_k (3 - S x_k²)/2。
mem[t_2] = f_add(mem[t_2], mem[q]).               ▷ 计数器自增，j := j + 1。
if mem[t_2] ≤ 0 goto instruction 6.               ▷ 只要 j ≤ 0 就继续回跳。
算法 7 的代码结束。
mem[b] = f_mul(mem[b], mem[inv_norm]).            ▷ b := b_T / ‖b_T‖。
EOF.                                              ▷ 文件结束命令。
```

#### Transformer 还能实现哪些数值线性代数算法？

上面这些算法是概念验证：说明用我们的 Transformer 构造可以搭出小型线性代数库。如所示，无论迭代多深，循环 Transformer 的规模都是常数。要实现迭代数值算法，可以把额外的函数纳入我们的架构。例如，QR 分解、Gauss–Seidel 迭代、Arnoldi 迭代或 Lanczos 算法都可以实现。虽然我们没有给出这些具体算法的详细代码，但上面的例子已足以说明该怎么做。

## 9 在推理时模拟学习算法

本节展示我们的统一模板有能力模拟随机梯度下降（SGD）。我们先考察线性模型的情形，再把结论推广到两层神经网络上的反向传播算法。我们把这个反向传播实现当作一个"函数"，在每一步调用它，从而展示如何用 SGD 更新模型的隐式权重。

我们的工作表明，只要推理调用/循环的次数足够多，循环 Transformer 就能对一大类模型有效地执行上下文学习并达到较高精度。[^1] 与 [^11] 等已有研究把上下文学习限制在比我们更深的 Transformer 模型的一次推理调用之内，这限制了可学习的模型种类与可达精度。要实现 SGD 这类复杂的迭代程序，除非推翻被广泛相信的复杂性猜想，否则要么用带循环结构的 Transformer，要么用规模随程序深度增长的模型。此外，这也是第一项表明 Transformer 能在比线性回归更一般的损失函数与模型上实现 SGD 的工作。

#### 线性模型中的随机梯度下降。

算法 9 给出了在线性模型中运行 SGD 的程序；即执行形如 ${{\mathbf{w}}}_{t+1}={{\mathbf{w}}}_{t}-\eta\sum_{i=1}^{\mathcal{D}}({{\mathbf{w}}}^{\top}{{\mathbf{x}}}_{i}-y_{i}){{\mathbf{x}}}_{i}$ 的更新，其中 ${{\mathbf{w}}}$ 是权重向量，$({{\mathbf{x}}}_{i},y_{i})$ 是第 $i-$ 个数据点的特征–标签对，$\eta$ 是步长。程序遍历用户给出的 $\mathcal{D}$ 个数据点，跑完一遍后回到第一个点。步长由用户作为输入给出。

###### 引理 14.

设 ${\epsilon}>0$，则存在一个 13 层、1 个头、维度 $O(\log(\mathcal{D})+d)$ 的 Transformer，它使用 5.2 节的统一注意力计算机框架，在一组 $\mathcal{D}$ 个数据点 $({{\mathbf{x}}}_{i},y_{i})\in\mathbb{R}^{d+1}$（$i=1,\ldots,\mathcal{D}$）上，对权重向量 ${{\mathbf{w}}}\in\mathbb{R}^{d}$ 实现 $T$ 次 SGD 迭代，误差不超过 ${\epsilon}$。步长作为参数传给程序。

###### 注 4.

误差由两个参数控制：温度 $\lambda$ 与引理 7 证明中所用的常数。若要实现任意损失函数 $f$，从而执行形如 ${{\mathbf{w}}}_{t+1}={{\mathbf{w}}}_{t}-\eta\sum_{i=1}^{\mathcal{D}}f^{\prime}({{\mathbf{w}}}^{\top}{{\mathbf{x}}}_{i}-y_{i}){{\mathbf{x}}}_{i}$ 的更新，就会因为引理 5 里用到 Barron 定理（定理 3）而引入额外误差。具体地，一般需要 $poly(T\mathcal{D})$ 个头才能控制住这一逼近误差。不过，如果损失函数 $f(x)$ 的导数 $f^{\prime}(x)$ 是 sigmoid 之和，那么头数就等于所需的 sigmoid 数目，构造的这个方面不会带来误差。

**算法 9　用我们的统一注意力计算机模拟 SGD 的程序**

```
mem[w] = w, mem[η] = η.                        ▷ 权重与步长所在的位置。
mem[x_0+i-1] = x_i, i = 1, …, D.                ▷ 数据点所在的位置。
mem[y_0+i-1] = y_i, i = 1, …, D.                ▷ 标签所在的位置。
p_{x_*} = x_0.                                  ▷ p_{x_*} 是指向第一个数据的指针。
p_{y_*} = y_0.                                  ▷ p_{y_*} 是指向第一个标签的指针。
p_PC = instr_1.                                 ▷ 程序计数器指向第一条指令。
mem[q] = 1, mem[p] = 0, mem[z] = n.             ▷ 常量。
mem[j] = -D.                                    ▷ 轮内迭代计数器初始化为 -n。
mem[k] = -T.                                    ▷ 轮次计数器初始化为 -T。
(instr_1)  mem[temp] = f_mul(mem[p_{x_*}], mem[w]).             ▷ 内积：w^T x_i。
(instr_2)  mem[temp] = f_sub(mem[temp], mem[p_{y_}]).           ▷ 减去标签：w^T x_i - y_i。
(instr_3)  mem[temp] = f_mul(mem[p_{x_}], mem[temp]).           ▷ 乘以数据点 x_i。
mem[temp] = f_mul(mem[temp], mem[η]).           ▷ 乘以步长。
mem[w] = f_sub(mem[w], mem[temp]).              ▷ 从 w 中减去一步梯度。
mem[instr_1] = f_incr_pointer(mem[instr_1]).    ▷ 指针自增。
mem[instr_2] = f_incr_pointer(mem[instr_2]).    ▷ 指针自增。
mem[instr_3] = f_incr_pointer(mem[instr_3]).    ▷ 指针自增。
mem[j] = f_add(mem[j], mem[q]).                 ▷ 轮内迭代计数器加 1。
if mem[j] ≤ 0 goto 1.                           ▷ 回到第一个数据点。
mem[j] = -D.                                    ▷ 重置计数器。
mem[instr_1] = f_reset_pointer(mem[instr_1], x_0).  ▷ 重置指针。
mem[instr_2] = f_reset_pointer(mem[instr_2], y_0).  ▷ 重置指针。
mem[instr_3] = f_reset_pointer(mem[instr_3], x_0).  ▷ 重置指针。
mem[k] = f_add(mem[k], mem[q]).                 ▷ 轮次计数器加 1。
if mem[k] ≤ 0 goto 1.                           ▷ 回到第一个数据点。
EOF.                                            ▷ 文件结束命令。
```

下面详细说明实现随机梯度下降算法的关键步骤。算法中用到三个指针，即 ${{\mathbf{p}}}_{\texttt{PC}}$、${{\mathbf{p}}}_{x_{*}}$ 与 ${{\mathbf{p}}}_{y_{*}}$。第一个称为程序计数器，用来遍历命令；跑完一遍所有数据点后，程序计数器被重置到第一条指令（第 16 行），直到完成 $T$ 个完整轮次。第二与第三个分别称为数据指针与标签指针，逐个遍历特征与标签。指针 ${{\mathbf{p}}}_{x_{*}}$ 需要在指令 1 与指令 3 中都自增，这样下一轮迭代时它们已从 $\text{instr}_{i}({{\mathbf{p}}}_{x_{*}},w,temp)\to\text{instr}_{i}({{\mathbf{p}}}_{x_{*}}+1,w,temp)$（$i=1,3$）更新过了。第 7 行中的指针 ${{\mathbf{p}}}_{y_{*}}$ 同理。最后，我们在第 13、14 行重置这两个指针，回到第一个特征与标签。

为便于理解，需说明第 6–8 行修改的是指令本身；我们也可以不这么做，而是把第 1–3 行复制 $\mathcal{D}$ 份，每份使用指向不同（特征，标签）对的参数指针。那样一来，*指令*数将是 $7\mathcal{D}$。

注意，函数 $f_{\text{incr\_pointer}}$ 与 $f_{\text{reset\_pointer}}$ 可以直接用引理 16 实现。

#### 反向传播与 SGD。

现在我们把引理 14 的结论推广到带非线性激活函数的两层神经网络；算法 12 展示了当激活函数取 sigmoid 时该如何实现。

与本节最接近的是 [^1] 的工作，作者证明在只用解码器的 Transformer 架构下，线性模型中做一步 SGD 只需常数层数。

**算法 10　反向传播**

```
损失函数：J(x) = (1/2) x^2
输入：W_1 ∈ R^{m×d}, b_1 ∈ R^m, W_2 ∈ R^{m×1}, b_2 ∈ R, x ∈ R^d, y ∈ R
计算 z = W_1 x + b_1。
计算 a = σ(z)。
计算 o = W_2 a + b_2。
计算 δ_2 = (o - y)。
计算 δ_1 = σ'(z) ⊙ W_2 (o - y)。
计算 ∂J/∂W_2 = δ_2 a^T。
计算 ∂J/∂b_2 = δ_2。
计算 ∂J/∂W_1 = δ_1 x^T。
计算 ∂J/∂b_1 = δ_1。
```

###### 引理 15.

设 ${\epsilon}>0$，则存在一个 13 层、1 个头、维度 $O(\log(\mathcal{D})+d)$ 的 Transformer，它使用 5.2 节的统一注意力计算机框架，在一组 $\mathcal{D}$ 个数据点 $({{\mathbf{x}}}_{i},y_{i})\in\mathbb{R}^{d+1}$（$i=1,\ldots,\mathcal{D}$）上，对两层神经网络实现 $T$ 次 SGD 迭代，误差不超过 ${\epsilon}$。步长作为参数传给程序。

###### 注 5.

我们在算法 11 中给出的程序被实现为一个独立函数，并被多次调用。具体地，在算法 12 的第 1 行，我们在每次迭代时用不同的数据点调用反向传播算法。就我们的构造而言，这意味着不同的指令，总共 $O(\mathcal{D})$ 条，每条带有指向不同数据点的参数指针。不过，如算法 9 那样使用能修改指令本身的指针，会得到一个长度恒定的程序；我们没那么做，是为了压缩程序的总长度。

###### 注 6.

若要支持不同的激活函数，可以用引理 5 把激活函数及其导数表示为 sigmoid 之和。那种情况下头数需要达到 $poly(T\mathcal{D})$，才能控制逼近引入的误差。

**算法 11　模拟两层神经网络反向传播的程序**

```
输入：p_{w_1}, p_{w_2}, p_{b_1}, p_{b_2}   ▷ 指向权重与偏置的指针。
输入：p_x, p_y                            ▷ 指向数据点与标签的指针。
输入：η。                                 ▷ 指向步长的指针。
mem[q] = 1, mem[p] = 0, mem[r] = -1, mem[m] = m.  ▷ 常量。
mem[k] = 1.                               ▷ 迭代计数器，k := 1。
p_z = z_T^1.                              ▷ 供 z 使用的指针。
p_δ = δ_{1,T}^1.                          ▷ 供 δ_1 使用的指针。
(instr_1)  mem[temp] = f_trans(mem[p_{w_1}], mem[p]).   ▷ 构造 W_1^T。
mem[z] = f_mul(mem[temp], mem[p_x]).      ▷ 相乘：W_1 x。
mem[z] = f_add(mem[z], mem[p_{b_1}]).     ▷ 加上偏置：计算 z。
mem[a] = f_sigmoids(mem[z], mem[q]).      ▷ 计算 a = σ(z)。
mem[temp] = f_trans(mem[p_{w_2}], mem[p]). ▷ 构造 W_2^T。
mem[o] = f_mul(mem[temp], mem[a]).        ▷ 相乘：W_2 a。
mem[o] = f_add(mem[o], mem[p_{b_2}]).     ▷ 加上偏置：计算 o。
mem[δ_2] = f_sub(mem[o], mem[p_y]).       ▷ 计算 δ_2。
mem[δ_1] = f_mul(mem[p_{w_2}], mem[δ_2]). ▷ 相乘 W_2 δ_2。
mem[flag] = f_sub(mem[k], mem[m]).        ▷ 构造 k - m。
mem[p_z] = f_trans(mem[z], mem[p]).       ▷ 把 z 存入连续的内存单元。
mem[p_δ] = f_trans(mem[δ_1], mem[p]).     ▷ 把 δ_1 存入连续的内存单元。
if mem[flag] ≤ 0 goto 20.                 ▷ 若已遍历所有元素，则跳到下一条命令。
(instr_14)  mem[temp'] = f_sigmoids(mem[p], mem[p_z]).  ▷ 构造 σ(z_i)。
mem[temp''] = f_sub(mem[q], mem[temp']).  ▷ 构造 1 - σ(z_i)。
mem[temp'] = f_mul(mem[temp'], mem[temp'']). ▷ 构造 σ'(z_i) = σ(z_i)(1 - σ(z_i))。
(instr_17)  mem[p_δ] = f_mul(mem[temp'], mem[p_δ]). ▷ 构造 σ'(z_i)(W_2)_i(o - y)。
mem[instr_14] = f_incr_pointer(mem[instr_14]).  ▷ 指向 z 的下一个元素。
mem[instr_17] = f_incr_pointer(mem[instr_17]).  ▷ 指向 δ_1 的下一个元素。
mem[k] = f_add(mem[k], mem[q]).           ▷ 计数器自增，k := k + 1。
if mem[p] ≤ 0 goto 13.                    ▷ 回跳。
mem[instr_1] = f_reset_pointer(mem[instr_14], z^1_T).   ▷ 重置指针。
mem[instr_15] = f_reset_pointer(mem[instr_15], δ_{1,T}^1). ▷ 重置指针。
mem[grad_W_2] = f_mul(mem[δ_2], mem[a]).  ▷ 构造 ∂J/∂W_2。
mem[grad_b_2] = f_mul(mem[δ_2], mem[q]).  ▷ 构造 ∂J/∂b_2。
mem[grad_W_1] = f_mul(mem[δ_1], mem[p_x]). ▷ 构造 ∂J/∂W_1。
mem[grad_b_1] = f_mul(mem[δ_1], mem[q]).  ▷ 构造 ∂J/∂b_1。
mem[temp] = f_mul(mem[grad_W_2], mem[η]). ▷ 乘以步长。
mem[p_{w_2}] = f_sub(mem[p_{w_2}], mem[temp]). ▷ 更新 W_2。
mem[temp] = f_mul(mem[grad_W_1], mem[η]). ▷ 乘以步长。
mem[p_{w_1}] = f_sub(mem[p_{w_1}], mem[temp]). ▷ 更新 W_1。
mem[temp] = f_mul(mem[grad_b_2], mem[η]). ▷ 乘以步长。
mem[p_{b_2}] = f_sub(mem[p_{b_2}], mem[temp]). ▷ 更新 b_2。
mem[temp] = f_mul(mem[grad_b_1], mem[η]). ▷ 乘以步长。
mem[p_{b_1}] = f_sub(mem[p_{b_1}], mem[temp]). ▷ 更新 b_1。
```

**算法 12　用我们的统一注意力计算机模拟 SGD 的程序**

```
mem[w_1] = W_1, mem[w_2] = W_2.           ▷ 权重与偏置的位置。
mem[b_1] = b_1, mem[b_2] = b_2.           ▷ 偏置所在的位置。
mem[x_0+i-1] = x_i, i = 1, …, D.          ▷ 数据点所在的位置。
mem[y_0+i-1] = y_i, i = 1, …, D.          ▷ 标签所在的位置。
mem[z] = e.                               ▷ 损失函数选择的指示符
p_{x_*} = x_0.                            ▷ p_{x_*} 是指向第一个数据的指针。
p_{y_*} = y_0.                            ▷ p_{y_*} 是指向第一个标签的指针。
p_PC = instr_1.                           ▷ 程序计数器指向第一条指令。
mem[q] = 1, mem[p] = 0, mem[z] = n.       ▷ 常量。
mem[j] = -D.                              ▷ 轮内迭代计数器初始化为 -n。
mem[k] = -T.                              ▷ 轮次计数器初始化为 -T。
Backpropagation(w_1, w_2, b_1, b_2, p_{x_*}, p_{y_*})  ▷ 用反向传播执行一步 SGD
mem[j] = f_add(mem[j], mem[q]).           ▷ 轮内迭代计数器加 1。
p_{x_*} = f_incr_pointer(p_{x_*}).        ▷ 指向下一个数据点。
p_{y_*} = f_incr_pointer(p_{y_*}).        ▷ 指向下一个标签。
if mem[j] ≤ 0 goto 1.                     ▷ 回到开头，直到遍历完所有数据点。
mem[j] = -D.                              ▷ 重置计数器。
p_{x_*} = f_reset_pointer(p_{x_*}, x_0).  ▷ 重置指针。
p_{y_*} = f_reset_pointer(p_{y_*}, y_0).  ▷ 重置指针。
mem[instr_3] = f_reset_pointer(mem[instr_3], x_0). ▷ 重置指针。
mem[k] = f_add(mem[k], mem[q]).           ▷ 轮次计数器加 1。
if mem[k] ≤ 0 goto 1.                     ▷ 回到第一个数据点。
EOF.                                      ▷ 文件结束命令。
```

（译者注：算法 9 与算法 12 里 `mem[j] = -D.` 一行，原文写成 "initialized to $-n$"，而 $\mathcal{D}$ 与 $n$ 是两个不同的量；此处照原文译出，未作订正。）

#### 推广到任意深度。

上面这个算法是为在只含一个隐层的神经网络上模拟反向传播而设计的。但要注意，这一构造可以推广到任意深度的网络，代价是代码长度会随网络层数增长。原因在于，我们算法中的每一行代码都对应循环 Transformer 的一个周期，而所需周期数与网络的深度成正比。同样要注意，循环 Transformer 的周期数将等于网络的深度。因此这个算法的代价，与把 Transformer 网络循环网络深度那么多次成正比。这意味着网络越深，用我们的算法训练它的计算代价也越大。

## 10 结论与开放问题

本文表明，只要用特定权重对 Transformer 网络编程并把它置于循环之中，它就能充当通用计算机。我们证明常数数量的编码器层可以模拟基本的计算构件，例如字典序操作、非线性函数、函数调用、程序计数器与条件分支。我们构造了一台单指令集计算机（OISC），并用它把迭代算法映射为可由 Transformer 网络执行的程序。我们的结果包括若干常数深度的 Transformer，它们能模拟一台基础计算器、一个基础线性代数库，乃至完整的反向传播式上下文学习算法。这些发现揭示了 Transformer 网络作为可编程计算单元的潜力，也提供了对注意力机制的洞察。

我们的研究阐明注意力机制的通用性，说明哪怕只有一个循环也能造出能够模仿复杂迭代算法、执行通用程序的模型。这些发现还揭示了 Transformer 模型有效完成复杂数学与算法任务的能力。GPT-3 这类先进 Transformer 模型在获得上下文示例与指令时，很可能用到类似的内部子例程。从某种意义上说，当拿到上下文示例与指令时，这些模型或许具备唤起某项特定技能或算法的能力，就像一次函数调用。此事的独特之处在于，Transformer 的"编程语言"是自然语言，而不是传统代码。这就带来了用自然语言命令来控制和编程这些模型的可能性，进一步拓展它们作为可编程计算机的潜力。

总之，在"用 Transformer 网络构建可编程计算机"这一领域，还有若干开放问题值得进一步探索。最耐人寻味的一个可能，是把硬编码的模型与更大的预训练 Transformer 融合，以兼取双方所长。此外，由于我们的构造目前没有考虑输入的语言层面，如何把输入命令 token 化以映射到自然语言，将是一个有趣的课题。另一条有前景的研究路径是模型蒸馏：让更大的网络学会这些循环 Transformer 所执行的技能。同时，通过构建更小的网络、并以输入–输出对及内部表示作为训练对象来开展实验验证，也能让我们进一步看清这些设计的能力。最后，思考哪些架构改动能让上述设计更易实现和训练，也可能为该领域带来新的洞见。

## 附录 A　省略的证明（Ommited proofs）

（译者注：原文标题 "Ommited proofs" 拼写有误，应为 Omitted，此处照原样保留并补注。）

### A.1 指针的加法。

###### 引理 16.

存在一个单隐层前馈 ReLU 网络，隐层有 $8d$ 个激活、输出层有 $d$ 个神经元；当给定两个表示非负整数的 $d$ 维二进制向量时，它能够输出二者之和的二进制向量表示，只要和小于 $2^{d+1}$。

###### 证明.

为便于解释本证明，我们对整数采用 $\{0,1\}^{d}$ 二进制表示，而不采用 $\{\pm 1\}^{d}$ 二进制表示。不过，由于两种表示之间单个比特的转换很容易用简单的仿射变换完成，本证明对 $\{\pm 1\}^{d}$ 二进制表示同样成立。

设这两个整数为 $a$、$b$，并令 $c:=a+b$。我们假设 $c<2^{d}$。进一步，设 $a_{1}$ 是 $a$ 的最低位、$a_{d}$ 是最高位、$a_{i}$ 是第 $i$ 个最高位，对 $b$ 与 $c$ 同理。再设 $a_{[i]}$ 表示只取 $a$ 的最低 $i$ 个有效位所构成的整数。

注意 $c_{i}$ 只依赖于 $a$ 与 $b$ 的最低 $i$ 位，而不依赖 $a$ 或 $b$ 更高位。特别地，$c_{i}$ 只依赖于 $a_{[i]}+b_{[i]}$。令 $s:=a_{[i]}+b_{[i]}$，注意 $c_{i}=s_{i}$。再有 $s<2^{i+1}$，因而可用 $i+1$ 位表示。于是，每当 $c_{i}=1$，可能有两种情形：$(s_{i+1}=1,s_{i}=1)$；或 $(s_{i+1}=0,s_{i}=1)$。这等价于：$c_{i}=1$ 当且仅当 $s\in[2^{i-1},2^{i}-1]\cup[3\cdot 2^{i-1},2^{i+1}-1]$。该条件可由下面的 ReLU 算出：

$$
\begin{aligned}
c_{i}
&=({\textsf{ReLU}}(s-2^{i-1}+1)-{\textsf{ReLU}}(s-2^{i-1}))+({\textsf{ReLU}}(2^{i}-s)-{\textsf{ReLU}}(2^{i}-s-1))-1\\
&\quad+({\textsf{ReLU}}(s-3\cdot 2^{i-1}+1)-{\textsf{ReLU}}(s-3\cdot 2^{i-1})).
\end{aligned}
$$

于是，$c$ 的每一位都可用 6 个神经元算出。因此，计算整个和需要 $8d$ 个激活，用于减去残差项。∎

（译者注：上式每位只用 6 个神经元，而引理陈述与结论都写 $8d$；这里的 8 来自"减去残差项"后的宽裕取整，原文如此，未作改动。）

### A.2 非线性函数表示为 sigmoid 之和

###### 引理 17.

考虑如下形式的输入

$$
{{\mathbf{X}}}=\begin{bmatrix}{\bm{e}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}\in\mathbb{R}^{N+d_{x}\times 3d}.
$$

其中 $d$ 为选定值，$N$ 是我们编码的函数数目，$d_{x}$ 是 ${\mathbf{x}}$ 的维度。${\bm{e}}={\mathbf{e}}_{j}$ 是我们想选用的函数的指示向量。则存在一个含 3 层、$m$ 个头、维度 $O(d)$ 的基于 Transformer 的函数块，使得

$$
f({{\mathbf{X}}})=\begin{bmatrix}*&*&*&*&\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}
$$

其中 $*$ 表示会在下游被忽略的无关值。

###### 证明.

我们要做的第一件事，是把 ${\mathbf{x}}$ 移到第二个行块，如下：

$$
{{\mathbf{X}}}=\begin{bmatrix}{\bm{e}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}\to\begin{bmatrix}{\bm{e}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}
$$

这可以用一个 ReLU 前馈层完成，以输入最后一行的比特作为"该列是否含 ${{\mathbf{x}}}$"的指示位。

接着我们要实现如下变换

$$
\begin{bmatrix}{\bm{e}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}\xrightarrow{}\begin{bmatrix}*&*&*&*&\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}
$$

本证明沿用引理 5 的思路。我们同样把键、查询与值权重矩阵中对应的行置零，以忽略最后三行。令

$$
{{\mathbf{Q}}}^{i}=\begin{bmatrix}{\bm{0}}&{\mathbf{I}}_{d}\\
{\bm{0}}&{\bm{0}}\end{bmatrix},{{\mathbf{K}}}^{i}=\begin{bmatrix}[{\mathbf{a}}_{1i}\;\ldots\;{\mathbf{a}}_{Ni}]&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\end{bmatrix},{{\mathbf{V}}}^{i}=\begin{bmatrix}[c_{1i}\;\ldots\;c_{Ni}]&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\end{bmatrix}
$$

需说明，就本证明而言，每个 ${\mathbf{a}}_{i}$ 的末尾都多出一个元素，其值为 $-\log(3d-1)$，而向量 ${\mathbf{x}}$ 的最后一个元素等于 1。于是有

$$
\begin{aligned}
\sigma_{\text{S}}(({{\mathbf{K}}}^{i}{{\mathbf{X}}})^{T}({{\mathbf{Q}}}^{i}{{\mathbf{X}}}))
&=\begin{bmatrix}{\mathbf{a}}_{ji}^{\top}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}\\
\end{bmatrix}\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
\end{bmatrix}\\
&=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\mathbf{a}}_{ji}^{\top}{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
\end{bmatrix}\\
&=\begin{bmatrix}*&*&{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*&*&*\\
*&*&*&*&*&*\\
*&*&*&*&*&*\\
*&*&*&*&*&*\\
*&*&*&*&*&*\\
*&*&*&*&*&*\\
\end{bmatrix}
\end{aligned}
$$

因为 ${\mathbf{a}}_{ji}^{\top}{\mathbf{x}}={\mathbf{a}}_{ji}^{\top}{\mathbf{x}}-\log{3d-1}$，从而 $e^{{\mathbf{a}}_{ji}^{\top}{\mathbf{x}}}/(3d-1+e^{{\mathbf{a}}_{ji}^{\top}{\mathbf{x}}})={\sigma}({\mathbf{a}}_{ji}^{\top}{\mathbf{x}})$——这里对内积 ${\mathbf{a}}_{ji}^{\top}{\mathbf{x}}$ 的记号略有滥用，以包含额外的修正偏置项。因此，

$$
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{T}({{\mathbf{Q}}}{{\mathbf{X}}}))=\begin{bmatrix}*&*&c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*&*&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
\end{bmatrix}
$$

对所有头求和并加上残差，得到

$$
\begin{bmatrix}*&*&\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*&*&*\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}
$$

最后，我们仿照引理 3 再加一层，把结果写到所需的输出位置。于是得到

$$
\begin{bmatrix}*&*&*&*&\sum_{i=1}^{m}c_{ji}{\sigma}({\mathbf{x}}^{T}{\mathbf{a}}_{ji})&*\\
{\bm{0}}&{\bm{0}}&{\mathbf{x}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2:d}&{\bm{0}}&{{\mathbf{p}}}_{d+2:2d}&{{\mathbf{p}}}_{2d+1}&{{\mathbf{p}}}_{2d+2:3d}\\
0&0_{2:d}&1&0_{d+2:2d}&0&0_{2d+2:3d}\end{bmatrix}
$$

∎

不过，我们还有另一种控制输入的方式，即通过每个注意力机制的规模来控制，而它直接由嵌入的维度 $d$ 决定。

###### 引理 18.

考虑如下形式的输入

$$
{{\mathbf{X}}}=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
0&\dots&0&\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}
$$

其中 ${\bm{e}}_{i}$ 是第 $i$ 个位置为 $1$ 的独热向量，且 ${\bm{x}}\in\mathbb{R}^{d}$。设 $m$ 是表示某个函数所需的 sigmoid 数目，则存在一个单层、单头的 Transformer，使得

$$
{\mathrm{Attn}}({{\mathbf{X}}})=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
\sigma({\mathbf{a}}_{1}^{\top}{\bm{x}})&\dots&\sigma({\mathbf{a}}_{m}^{\top}{\bm{x}})\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}
$$

###### 证明.

令

$$
{{\mathbf{K}}}=\begin{bmatrix}{\bm{0}}^{\top}&0&{\bm{0}}^{\top}&{\bm{e}}_{1}^{\top}\\
\vdots&\vdots&\vdots&\vdots\\
{\bm{0}}^{\top}&0&{\bm{0}}^{\top}&{\bm{e}}_{m}^{\top}\end{bmatrix},{{\mathbf{Q}}}=\begin{bmatrix}{\mathbf{a}}_{1}^{\top}&0&-C{\bm{e}}_{1}^{\top}&{\bm{0}}^{\top}\\
\vdots&\vdots&\vdots&\vdots\\
{\mathbf{a}}_{m}^{\top}&0&-C{\bm{e}}_{m}^{\top}&{\bm{0}}^{\top}\\
{\bm{0}}^{\top}&0&{\bm{0}}^{\top}&{\bm{0}}^{\top}\end{bmatrix}
$$

于是

$$
{{\mathbf{K}}}{{\mathbf{X}}}={\mathbf{I}}_{d},{{\mathbf{Q}}}{{\mathbf{X}}}=\begin{bmatrix}{\mathbf{a}}_{1}^{\top}{\bm{x}}&-C+{\mathbf{a}}_{1}^{\top}{\bm{x}}&\dots&-C+{\mathbf{a}}_{1}^{\top}{\bm{x}}\\
-C+{\mathbf{a}}_{2}^{\top}{\bm{x}}&{\mathbf{a}}_{2}^{\top}{\bm{x}}&\dots&-C+{\mathbf{a}}_{2}^{\top}{\bm{x}}\\
\vdots&\vdots&\vdots&\vdots\\
-C+{\mathbf{a}}_{m}^{\top}{\bm{x}}&-C+{\mathbf{a}}_{m}^{\top}{\bm{x}}&\dots&{\mathbf{a}}_{m}^{\top}{\bm{x}}\\
0&0&\dots&0\end{bmatrix}
$$

应用 softmax 后得到

$$
\sigma_{s}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})\approx\begin{bmatrix}\sigma({\mathbf{a}}_{1}^{\top}{\bm{x}})&0&\dots&0\\
0&\sigma({\mathbf{a}}_{2}^{\top}{\bm{x}})&\dots&0\\
\vdots&\vdots&\vdots&\vdots\\
0&0&\dots&\sigma({\mathbf{a}}_{m}^{\top}{\bm{x}})\\
*&0&\dots&*\end{bmatrix},
$$

只要 $C$ 足够大。接下来置

$$
{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&0&{\bm{0}}&0&\ldots&0\\
{\bm{0}}&0&{\bm{0}}&c_{1}&\ldots&c_{m}\\
{\bm{0}}&0&{\bm{0}}&0&\ldots&0\\
{\bm{0}}&0&{\bm{0}}&0&\ldots&0\end{bmatrix}
$$

于是得到

$$
{{\mathbf{V}}}{{\mathbf{X}}}=\begin{bmatrix}0&0&\dots&0&0\\
c_{1}&c_{2}&\dots&c_{m}&0\\
0&0&\dots&0&0\\
\vdots&\vdots&\vdots&\vdots&\vdots\\
0&0&\dots&0&0\end{bmatrix}
$$

因此有

$$
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{s}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\begin{bmatrix}0&\dots&0\\
c_{1}\sigma({\mathbf{a}}_{1}^{\top}{\bm{x}})&\dots&c_{m}\sigma({\mathbf{a}}_{m}^{\top}{\bm{x}})\\
0&\dots&0\\
\vdots&\vdots&\vdots&\vdots\\
0&\dots&0\\
0&\dots&0\end{bmatrix},
$$

以及

$$
{{\mathbf{X}}}+{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{s}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
c_{1}\sigma({\mathbf{a}}_{1}^{\top}{\bm{x}})&\dots&c_{m}\sigma({\mathbf{a}}_{m}^{\top}{\bm{x}})\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}.
$$

∎

###### 推论 6.

考虑如下形式的输入

$$
{{\mathbf{X}}}=\begin{bmatrix}{\bm{x}}&\dots&{\bm{0}}\\
0&\dots&0&\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}
$$

其中 $m$ 是我们所用 sigmoid 的数目，${\bm{e}}_{i}$ 是指示向量，${\mathbf{x}}\in\mathbb{R}^{d}$；则存在一个 3 层、单头的 Transformer，使得

$$
{\mathrm{Attn}}({{\mathbf{X}}})=\begin{bmatrix}\sum_{i=1}^{m}\sigma({\mathbf{a}}_{i}^{\top}{\bm{x}})&\dots&\sum_{i=1}^{m}\sigma({\mathbf{a}}_{i}^{\top}{\bm{x}})\\
{\bm{0}}&\dots&{\bm{0}}\end{bmatrix}
$$

###### 证明.

给定输入

$$
{{\mathbf{X}}}=\begin{bmatrix}{\bm{x}}&\dots&{\bm{0}}\\
0&\dots&0&\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix},
$$

我们如下设置查询与键矩阵：

$$
{{\mathbf{K}}}={{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}^{\top}&0&{\bm{1}}&{\bm{1}}\end{bmatrix}.
$$

于是得到

$$
({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}}=\begin{bmatrix}d&\dots&d\\
\vdots&\dots&\vdots\\
d&\dots&d\end{bmatrix}.
$$

把值矩阵设为

$$
\begin{bmatrix}d{\mathbf{I}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix},
$$

得到

$$
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
0&\dots&0&\\
{\bm{0}}&\dots&{\bm{0}}\\
{\bm{0}}&\dots&{\bm{0}}\end{bmatrix}.
$$

于是，注意力层的输出为：

$$
{{\mathbf{X}}}+{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\begin{bmatrix}2{\bm{x}}&\dots&{\bm{x}}\\
0&\dots&0&\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}.
$$

注意，利用最后几行的嵌入与一个前馈网络，可以得到如下结果

$$
\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
0&\dots&0&\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}.
$$

现在，把这一结果送入引理 18 的 Transformer，将得到

$$
{\mathrm{Attn}}({{\mathbf{X}}})=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
c_{1}\sigma({\mathbf{a}}_{1}^{\top}{\bm{x}})&\dots&c_{m}\sigma({\mathbf{a}}_{m}^{\top}{\bm{x}})\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}.
$$

对第三层，我们如下设置键与查询矩阵

$$
{{\mathbf{K}}}={{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}^{\top}&0&{\bm{1}}&{\bm{1}}\end{bmatrix}.
$$

于是得到

$$
({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}}=\begin{bmatrix}m&\dots&m\\
\vdots&\dots&\vdots\\
m&\dots&m\end{bmatrix}.
$$

把值矩阵设为

$$
\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&m&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix},
$$

得到

$$
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})=\begin{bmatrix}{\bm{x}}&\dots&{\bm{x}}\\
\sum_{i=1}^{m}c_{i}\sigma({\mathbf{a}}_{i}^{\top}{\bm{x}})&\dots&\sum_{i=1}^{m}c_{i}\sigma({\mathbf{a}}_{i}^{\top}{\bm{x}})\\
{\bm{1}}-{\bm{e}}_{1}&\dots&{\bm{1}}-{\bm{e}}_{m}\\
{\bm{e}}_{1}&\dots&{\bm{e}}_{m}\end{bmatrix}.
$$

最后，可以用前馈层把结果移到第一行。∎

### A.3 矩阵转置

###### 引理 19.

固定 $\epsilon>0$，考虑如下形式的输入

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|c|c|cc}{\mathbf{A}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{\mathbf{P}}_{1}^{\prime}&{\mathbf{P}}_{2}^{\prime}&{\mathbf{P}}_{3}^{\prime}&\dots&{\mathbf{P}}_{d}^{\prime}\end{array}\right].
$$

其中 ${\mathbf{A}}\in\mathbb{R}^{d\times d}$；则存在一个含 4 层、1 个头、维度 $r=2d+2\log d=O(d)$ 的基于 Transformer 的函数块，输出如下矩阵

$$
{{\mathbf{X}}}=\left[\begin{array}[]{c|c|c|cc}{\mathbf{A}}^{\prime}&{\mathbf{A}}^{\prime}&{\mathbf{A}}^{\prime}&\dots&{\mathbf{A}}^{\prime}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{\mathbf{P}}_{1}^{\prime}&{\mathbf{P}}_{2}^{\prime}&{\mathbf{P}}_{3}^{\prime}&\dots&{\mathbf{P}}_{d}^{\prime}\end{array}\right].
$$

其中 ${\mathbf{A}}^{\prime}={\mathbf{A}}^{\top}+\epsilon{\mathbf{M}}$，对某个 $\lVert{\mathbf{M}}\rVert\leq 1$。

###### 证明.

我们可以借助注意力机制把矩阵 ${\mathbf{A}}$ 向量化为一个 $d^{2}$ 维向量，如式 (39) 所示。注意，一旦矩阵变成这种形式，我们就可以通过对矩阵的列施加一个固定置换，得到 ${\mathbf{A}}^{\top}$ 的向量化形式。得到向量形式的转置后，再用注意力机制把它还原成矩阵，即得所需的矩阵变换。下面说明这个过程：

*向量化：* 假定输入具有如下形式，其中 ${\mathbf{A}}$ 是待向量化的矩阵。

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc}{\mathbf{A}}&{\bm{0}}&\dots&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{\mathbf{P}}_{1}^{\prime}&{\mathbf{P}}_{2}^{\prime}&\dots&{\mathbf{P}}_{d}^{\prime}\end{array}\right].
$$

这里 ${\mathbf{P}}_{i}^{\prime}$ 表示一个含 $d$ 列的矩阵，每一列都是 ${{\mathbf{p}}}_{i}$。

第一层用 ${{\mathbf{p}}}_{1:d}$ 这些编码把矩阵 ${\mathbf{A}}$ 复制 $d$ 份，如下：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc}{\mathbf{A}}&{\bm{0}}&\dots&{\bm{0}}\\
{\mathbf{A}}&{\mathbf{A}}&\dots&{\mathbf{A}}\\
{{\mathbf{p}}}_{1:d}&{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{{\mathbf{P}}}_{1}^{\prime}&{{\mathbf{P}}}_{2}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\end{array}\right].
$$

第二层的前馈部分随即用编码 ${{\mathbf{p}}}_{i}^{\prime}$ 把第二个行块中的矩阵向量化，如下：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{ccc}{\mathbf{A}}&\dots&{\bm{0}}\\
\begin{bmatrix}A_{(1,1)}&\dots&A_{(1,d)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}&\dots&\begin{bmatrix}A_{(d,1)}&\dots&A_{(d,d)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}\\
{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{{\mathbf{P}}}_{1}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\end{array}\right].
$$

实现方式是显式定义一个神经网络：当对应编码为 ${{\mathbf{P}}}_{i}^{\prime}$ 时保留第 $i-$ 行，并把它放到第 $d+1$ 行。

*向量形式下的转置：* 一旦矩阵已作为暂存区的第二个行块被向量化，下面这组键与查询矩阵

$$
{{\mathbf{K}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\mathbf{I}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\mathbf{I}}\end{bmatrix},{{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\mathbf{I}}\\
{\bm{0}}&{\bm{0}}&{\mathbf{I}}&{\bm{0}}\end{bmatrix},
$$

会使头输出如下结果，也就是 ${\mathbf{A}}^{\top}$ 的向量化形式（位于第二个行块）

$$
{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}({{\mathbf{Q}}}{{\mathbf{X}}}))=\left[\begin{array}[]{ccc}*&\dots&*\\
\begin{bmatrix}A_{(1,1)}&\dots&A_{(d,1)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}&\dots&\begin{bmatrix}A_{(1,d)}&\dots&A_{(d,d)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}\\
{{\mathbf{P}}}_{1}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\\
{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\end{array}\right].
$$

接着，使用如下的值矩阵得到

$$
{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix},
$$

$$
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}({{\mathbf{Q}}}{{\mathbf{X}}}))=\left[\begin{array}[]{ccc}{\bm{0}}&\dots&{\bm{0}}\\
\begin{bmatrix}A_{(1,1)}&\dots&A_{(d,1)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}&\dots&\begin{bmatrix}A_{(1,d)}&\dots&A_{(d,d)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}\\
{\bm{0}}&\dots&{\bm{0}}\\
{\bm{0}}&\dots&{\bm{0}}\end{array}\right],
$$

把 ${{\mathbf{X}}}$ 加回来（见式 (1)），得到

$$
{{\mathbf{X}}}+{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}({{\mathbf{Q}}}{{\mathbf{X}}}))=\left[\begin{array}[]{ccc}{\mathbf{A}}&\dots&{\bm{0}}\\
\begin{bmatrix}A_{(1,1)}&\dots&A_{(d,1)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}&\dots&\begin{bmatrix}A_{(1,d)}&\dots&A_{(d,d)}\\
{\bm{0}}&\dots&{\bm{0}}\\
\end{bmatrix}\\
{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{{\mathbf{P}}}_{1}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\end{array}\right].
$$

借助前馈层与编码 ${{\mathbf{P}}}_{i}^{\prime}$，得到

$$
{{\mathbf{X}}}=\left[\begin{array}[]{ccc}{\mathbf{A}}&\dots&{\bm{0}}\\
\begin{bmatrix}A_{(1,1)}&\dots&A_{(d,1)}\\
{\bm{0}}&\dots&{\bm{0}}\end{bmatrix}&\dots&\begin{bmatrix}{\bm{0}}&\dots&{\bm{0}}\\
A_{(1,d)}&\dots&A_{(d,d)}\end{bmatrix}\\
{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{{\mathbf{P}}}_{1}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\end{array}\right].
$$

再用一个注意力层与第一行编码，得到

$$
{{\mathbf{X}}}=\left[\begin{array}[]{ccc}{\mathbf{A}}^{\top}&\dots&{\mathbf{A}}^{\top}\\
{\bm{0}}&\dots&{\bm{0}}\\
{{\mathbf{p}}}_{1:d}&\dots&{{\mathbf{p}}}_{1:d}\\
{{\mathbf{P}}}_{1}^{\prime}&\dots&{{\mathbf{P}}}_{d}^{\prime}\end{array}\right].
$$

（译者注：本小节原文没有写出"∎"结束符，此处照原样保留。）

### A.4 通过线性化 softmax 实现矩阵乘法

我们要说明如何实现矩阵乘法，使其契合我们的统一模板。为此，需以 ${\mathbf{A}}^{\top}{\mathbf{B}}$（其中 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$，$k,m,n<d$）为例说明可以实现如下变换

$$
\left[\begin{array}[]{cc|cc|cc}{\mathbf{A}}&{\bm{0}}&{\mathbf{B}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]\xrightarrow{}\left[\begin{array}[]{cc|cc|cc}*&*&*&*&{\mathbf{A}}^{\top}{\mathbf{B}}&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{array}\right]
$$

###### 引理 20.

设 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$；则对任意 $\epsilon>0$，存在一个含 2 层、1 个头、维度 $r=O(d)$ 的基于 Transformer 的函数块，输出乘积 ${\mathbf{A}}^{T}{\mathbf{B}}^{T}+{\epsilon}{\mathbf{M}}$，其中 $\lVert{\mathbf{M}}\rVert\leq 1$。

###### 推论 7.

设 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$；则对任意 $\epsilon>0$，存在一个含 2 层、1 个头、维度 $r=O(d)$ 的基于 Transformer 的函数块，输出乘积 ${\mathbf{B}}^{\top}{\mathbf{A}}+{\epsilon}{\mathbf{M}}$，其中 $\lVert{\mathbf{M}}\rVert\leq 1$。

###### 推论 8.

设 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$；则对任意 $\epsilon>0$，存在一个含 2 层、1 个头、维度 $r=O(d)$ 的基于 Transformer 的函数块，输出乘积 ${\mathbf{B}}^{\top}{\mathbf{B}}+{\epsilon}{\mathbf{M}}$，其中 $\lVert{\mathbf{M}}\rVert\leq 1$。

###### 推论 9.

设 ${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$；则对任意 $\epsilon>0$，存在一个含 2 层、1 个头、维度 $r=O(d)$ 的基于 Transformer 的函数块，输出乘积 ${\mathbf{A}}^{\top}{\mathbf{A}}+{\epsilon}{\mathbf{M}}$，其中 $\lVert{\mathbf{M}}\rVert\leq 1$。

我们只证明其中第一条，其余都是它的简单推论。

###### 证明.

设 ${\mathbf{M}}\in\mathbb{R}^{2d\times 2d}$，${\mathbf{A}}\in\mathbb{R}^{k\times m}$，${\mathbf{B}}\in\mathbb{R}^{k\times n}$ 为如下矩阵：

$$
{\mathbf{M}}=\begin{bmatrix}{\mathbf{A}}&{\bm{0}}&{\mathbf{B}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}.
$$

补零的行与列保证矩阵 $M$ 是 $2d\times 2d$。接着考虑如下形式的输入矩阵：

$$
{{\mathbf{X}}}=\begin{bmatrix}{\mathbf{M}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&\mathbf{1}\mathbf{1}^{\top}&{\bm{0}}\\
{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
&{{\mathbf{p}}}^{(1)}&\\
&{{\mathbf{p}}}^{(2)}&\\
{\bm{0}}&\mathbf{1}^{T}&{\bm{0}}\end{bmatrix}
$$

其中 $\mathbf{1}\in\mathbb{R}^{2d}$ 是全 1 向量。单位矩阵 ${\mathbf{I}}$ 与全 1 矩阵 $\mathbf{1}\mathbf{1}^{\top}$ 属于输入设计的一部分，恒为固定值。眼下我们先通过把键、查询与值权重矩阵的相应行置零，忽略编码与最后一行。这些行将用来把输出复制到我们想要的位置。

关注其余各行，把键与查询权重矩阵设为

$$
{{\mathbf{K}}}={\mathbf{I}},{{\mathbf{Q}}}=\begin{bmatrix}c{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&C{\mathbf{I}}\\
{\bm{0}}&{\mathbf{I}}&{\bm{0}}\end{bmatrix},{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&ne^{C}{\mathcal{D}}_{d}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
$$

其中 ${\mathcal{D}}_{d}\in\mathbb{R}^{2d\times 2d}$ 是对角矩阵，前 $d$ 个对角元为 $1$，其余为 0。于是有

$$
\begin{aligned}
({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}}
&=\begin{bmatrix}{\mathbf{M}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&\mathbf{1}\mathbf{1}^{\top}&{\bm{0}}\\
{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
\end{bmatrix}^{\top}\begin{bmatrix}c{\mathbf{M}}&{\bm{0}}&{\bm{0}}\\
C{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&\mathbf{1}\mathbf{1}^{\top}&{\bm{0}}\end{bmatrix}\\
&=\begin{bmatrix}c{\mathbf{M}}^{\top}{\mathbf{M}}&\mathbf{1}\mathbf{1}^{\top}&{\bm{0}}\\
C\mathbf{1}\mathbf{1}^{\top}&{\bm{0}}&{\bm{0}}\\
&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
\end{aligned}
$$

（译者注：第二个矩阵原文即写作三行、每行三块，与上式对齐后第三行块只给出两个元素，属原文排版瑕疵，照原样保留。）

上面每一列的前 $2d$ 个分量形如

$$
\begin{bmatrix}cz_{1i}&cz_{2i}&\dots&cz_{ni}&C\mathbf{1}^{\top}&{\bm{0}}\end{bmatrix}
$$

对每一列施加 softmax $\sigma_{s}$ 后，得到

$$
\sigma_{s}(cz_{ij})=\dfrac{e^{cz_{ij}}}{\sum_{j=1}^{n}e^{cz_{ij}}+n(e^{C}+1)}
$$

其中 $n=2d$，$z_{ij}$ 是矩阵 ${\mathbf{M}}^{\top}{\mathbf{M}}$ 的 $(i,j)$ 元素。令 $\ell(\cdot)$ 表示上述变换，则

$$
\begin{aligned}
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})
&=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}\\
ne^{C}{\mathcal{D}}_{d}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}\begin{bmatrix}\ell(c{\mathbf{M}}^{\top}{\mathbf{M}})&*&*\\
*&*&*\\
*&*&*\end{bmatrix}\\
&=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}\\
ne^{C}{\mathcal{D}}_{d}\ell(c{\mathbf{M}}^{\top}{\mathbf{M}})&*&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}\\
&\approx\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}\\
\mathbf{1}\mathbf{1}^{\top}+c{\mathbf{M}}^{\top}{\mathbf{M}}&*&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
\end{aligned}
$$

再把残差加回来，得到

$$
{{\mathbf{X}}}=\begin{bmatrix}{\mathbf{M}}&{\bm{0}}&{\bm{0}}\\
\mathbf{1}\mathbf{1}^{\top}+c{\mathbf{M}}^{\top}{\mathbf{M}}&*&*\\
{\mathbf{I}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
$$

只要 $c$ 足够小、$C$ 足够大。这是因为

$$
\begin{aligned}
&ne^{C}\dfrac{e^{cx_{ij}}}{\sum_{j=1}^{n}e^{cx_{ij}}+n(e^{C}+1)}\\
&=e^{cx_{ij}}\dfrac{1}{1+\sum_{j=1}^{n}e^{cx_{ij}-C-\log n}+n}\\
&=(1+cx_{ij}+O((cx_{ij})^{2}))(1-e^{cx_{ij}-C-\log n}+O(e^{2(cx_{ij}-C-\log n)}))\\
&=(1+cx_{ij}+O((cx_{ij})^{2}))(1-e^{cx_{ij}-C-\log n})\\
&\approx(1+cx_{ij})
\end{aligned}
$$

现在用前馈层执行如下变换

$$
\begin{aligned}
{{\mathbf{X}}}
&=\begin{bmatrix}*&*&*\\
{\mathbf{M}}^{\top}{\mathbf{M}}&*&*\\
*&*&*\end{bmatrix}\\
&=\begin{bmatrix}*&*&*&*&*\\
{\mathbf{A}}^{\top}{\mathbf{A}}&{\bm{0}}&{\mathbf{A}}^{\top}{\mathbf{B}}&{\bm{0}}&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&*\\
{\mathbf{B}}^{\top}{\mathbf{A}}&{\bm{0}}&{\mathbf{B}}^{\top}{\mathbf{B}}&{\bm{0}}&*\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}&*\\
*&*&*&*&*\end{bmatrix}
\end{aligned}
$$

现在，若 ${{\mathbf{p}}}^{(1)}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{{\mathbf{p}}}_{2d+1:2d+n}&{\bm{0}}&{\bm{0}}\end{bmatrix}$、${{\mathbf{p}}}^{(2)}=\begin{bmatrix}{{\mathbf{p}}}_{1:n}&{{\mathbf{p}}}_{n+1:d}&{\bm{0}}&{{\mathbf{p}}}_{d+n+1:2d}&{{\mathbf{p}}}_{2d:3d}\end{bmatrix}$，我们就可以用引理 2 把 ${\mathbf{A}}^{\top}{\mathbf{B}}$ 复制到所需位置。∎

## 附录 B　误差分析

本附录通篇假设输入矩阵 ${\mathbf{X}}$ 的每个元素 $v_{i}$ 的绝对值都被某个常数 $G$ 界定，即 $\lvert v_{i}\rvert\leq G$。

#### 读写操作的误差。

如前面所说，位置编码具有如下性质：${{\mathbf{p}}}_{i}$ 是一个 $\log(n)$ 维的 $\pm 1$ 向量，即 $i$ 的二进制表示（以 $-1$ 代替 $0$）。因此 ${{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}=\log(n)$，而对 $i\neq j$ 有 ${{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{j}<\log(n)$。

每一次把一列复制到另一列，我们都构造出一个置换矩阵（由 0 与 1 构成的矩阵），从右侧乘输入矩阵 ${{\mathbf{X}}}\in\mathbb{R}^{d\times n}$，从而得到列空间的置换。因此我们只关注施加 softmax 后得到的 $n\times n$ 矩阵中的某一列。设 ${\mathbf{z}}$ 是该列，理想情况下我们要在某一位输出 $1$、其余位输出 $0$。在希望输出 $1$ 的那一位，比如第 $a-$ 位，内积为 ${\mathbf{z}}_{a}={{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}$（对某个 $i\in[n]$）。同列其余元素为 ${\mathbf{z}}_{b}\leq{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{j}$（$i\neq j$ 且 $a\neq b$）。于是

$$
\begin{aligned}
[\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})]_{i,i}
&=\dfrac{e^{\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}}}{e^{\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}}+\sum_{j\neq i}e^{\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{j}}}\\
&=\dfrac{1}{1+\sum_{j\neq i}e^{\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{j}}/e^{\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}}}
\end{aligned}
$$

由于对 $i\neq j$ 有 $\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{j}<\lambda{{\mathbf{p}}}_{i}^{\top}{{\mathbf{p}}}_{i}-\lambda$，我们有

$$
\begin{aligned}
[\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})]_{i,i}
&\geq\dfrac{1}{1+ne^{-\lambda}}\\
&\geq\dfrac{1}{1+e^{\log n-\lambda}}\\
&\geq 1-\dfrac{e^{\log n-\lambda}}{1+e^{\log n-\lambda}}\\
&\geq 1-e^{\log n-\lambda}
\end{aligned}
$$

因此，对 $i\neq j$，$[\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})]_{i,j}\leq e^{\log n-\lambda}$。这意味着存在 ${\epsilon}_{i}$（$i=1,\ldots,n$）使得

$$
\begin{aligned}
{\mathbf{z}}_{a}&=1-\varepsilon_{a},\text{ for some }\varepsilon_{a}\leq e^{\log n-\lambda}\\
{\mathbf{z}}_{b}&=\varepsilon_{b}\text{ for }b\neq a\text{ and for some }\varepsilon_{b}\leq e^{\log n-\lambda}
\end{aligned}
$$

于是有

$$
{\mathbf{z}}={\mathbf{z}}^{*}+\varepsilon
$$

其中 ${\mathbf{z}}^{*}$ 是目标向量，$\varepsilon$ 是包含误差 $\varepsilon_{a},\varepsilon_{b}$ 的向量。

现在设 ${\mathbf{x}}_{i}$ 是输入矩阵 ${{\mathbf{X}}}$ 的第 $i-$ 行，则有

$$
\begin{aligned}
{{\mathbf{X}}}{\mathbf{z}}
&={{\mathbf{X}}}{\mathbf{z}}^{*}+{{\mathbf{X}}}\varepsilon\\
&={{\mathbf{X}}}{\mathbf{z}}^{*}+\begin{bmatrix}\langle{\mathbf{x}}_{1},\varepsilon\rangle\\
\vdots\\
\langle{\mathbf{x}}_{d},\varepsilon\rangle\\
\end{bmatrix}
\end{aligned}
$$

在所有列都会变化的一般情形下，令 ${\mathbf{P}}=\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})$、${\mathbf{P}}^{*}$ 为目标矩阵，则

$$
{{\mathbf{X}}}{\mathbf{P}}={{\mathbf{X}}}{\mathbf{P}}^{*}+{{\mathbf{X}}}{{\mathbf{E}}}
$$

其中 ${\mathbf{E}}=\begin{bmatrix}\varepsilon_{1}&\ldots&\varepsilon_{n}\end{bmatrix}$ 是包含全部误差的矩阵，因此

$$
\begin{aligned}
\lVert{{\mathbf{X}}}{{\mathbf{P}}}-{{\mathbf{X}}}{{\mathbf{P}}}^{*}\rVert
&=\max_{1\leq j\leq n}\sum_{i=1}^{d}\lvert\langle{\mathbf{x}}_{i},\varepsilon_{j}\rangle\rvert\\
&\leq Gn^{2}de^{\log n-\lambda}\\
&\leq e^{\log Gdn^{3}-\lambda}
\end{aligned}
$$

于是，若 $\lambda>\log\dfrac{Gdn^{3}}{{\epsilon}}$，则有

$$
\lVert{{\mathbf{X}}}{{\mathbf{P}}}-{{\mathbf{X}}}{{\mathbf{P}}}^{*}\rVert\leq{\epsilon}
$$

#### 矩阵乘法的误差。

这一误差已在 A.4 节算过，这里再明确写出：

$$
\begin{aligned}
ne^{C}\dfrac{e^{cx_{ij}}}{\sum_{j=1}^{n}e^{cx_{ij}}+n(e^{C}+1)}
&=e^{cx_{ij}}\dfrac{1}{1+\sum_{j=1}^{n}e^{cx_{ij}-C-\log n}+n}\\
&=(1+cx_{ij}+O((cx_{ij})^{2}))(1-e^{cx_{ij}-C-\log n}+O(e^{2(cx_{ij}-C-\log n)}))
\end{aligned}
$$

令 $c=\frac{{\epsilon}_{1}}{C_{1}G}$（$C_{1}$ 为某常数）、$C=\log\dfrac{C_{2}}{{\epsilon}_{2}}$（$C_{2}$ 为某常数），则记 $A$ 为上式左端，有

$$
\begin{aligned}
A
&=ne^{C}\dfrac{e^{cx_{ij}}}{\sum_{j=1}^{n}e^{cx_{ij}}+n(e^{C}+1)}\\
&=e^{cx_{ij}}\dfrac{1}{1+\sum_{j=1}^{n}e^{cx_{ij}-C-\log n}+n}\\
&=(1+cx_{ij}+\dfrac{{\epsilon}_{1}^{2}x_{ij}^{2}}{G^{2}})(1-\dfrac{e^{cx_{ij}{\epsilon}_{2}}}{n}+\dfrac{e^{2cx_{ij}}{\epsilon}_{2}^{2}}{n^{2}})\\
&=(1+cx_{ij})(1-\dfrac{e^{cx_{ij}{\epsilon}_{2}}}{n}+\dfrac{e^{2cx_{ij}}{\epsilon}_{2}^{2}}{n^{2}})+\dfrac{{\epsilon}_{1}^{2}x_{ij}^{2}}{G^{2}}(1-\dfrac{e^{cx_{ij}}{\epsilon}_{2}}{n}+\dfrac{e^{2cx_{ij}}{\epsilon}_{2}^{2}}{n^{2}})
\end{aligned}
$$

于是

$$
\begin{aligned}
\lvert A-(1+cx_{ij})\rvert
&=\lvert-(1+cx_{ij})\dfrac{e^{cx_{ij}{\epsilon}_{2}}}{n}+\dfrac{e^{2cx_{ij}}{\epsilon}_{2}^{2}}{n^{2}}+\dfrac{{\epsilon}_{1}^{2}x_{ij}^{2}}{G^{2}}(1-\dfrac{e^{cx_{ij}}{\epsilon}_{2}}{n}+\dfrac{e^{2cx_{ij}}{\epsilon}_{2}^{2}}{n^{2}})\rvert\\
&\leq{\epsilon}_{1}^{2}(\dfrac{e^{{\epsilon}_{1}/C_{1}}{\epsilon}_{2}}{n}+2\dfrac{e^{2{\epsilon}_{1}/C_{1}}{\epsilon}_{2}^{2}}{n^{2}})+\dfrac{e^{{\epsilon}_{1}/C_{1}}{\epsilon}_{2}}{n}(1+\dfrac{{\epsilon}_{1}}{C_{1}})\\
&\leq 4\dfrac{e^{{\epsilon}_{1}/C_{1}}{\epsilon}_{2}}{n}
\end{aligned}
$$

因此，若 ${\epsilon}_{2}={\epsilon}/4$、${\epsilon}_{1}=C_{1}\log(n{\epsilon})$，则总误差小于 ${\epsilon}$。

#### 函数逼近。

引理 5 的误差是定理 3 的直接推论，与 $1/\sqrt{m}$ 成正比，其中 $m$ 是我们使用的头数。

#### $T$ 次操作后误差的累积。

固定 ${\epsilon}>0$，假设第 $t-$ 次迭代时输入为 ${{\mathbf{X}}}_{t}={{\mathbf{X}}}_{t}^{*}+{\epsilon}_{t}{\mathbf{M}}_{t}$，其中 ${{\mathbf{X}}}_{t}^{*}$ 是理想输入，$0<{\epsilon}_{t}<\dfrac{t{\epsilon}}{T}$，${\mathbf{M}}_{t}$ 是满足 $\lVert{\mathbf{M}}_{t}\rVert\leq 1$ 的矩阵；我们将证明 ${{\mathbf{X}}}_{t+1}={{\mathbf{X}}}_{t+1}^{*}+{\epsilon}_{t+1}{\mathbf{M}}_{t+1}$，其中 ${{\mathbf{X}}}_{t+1}^{*}$ 是理想输入，$0<{\epsilon}_{t+1}<\dfrac{(t+1){\epsilon}}{T}$，${\mathbf{M}}_{t+1}$ 是满足 $\lVert{\mathbf{M}}_{t+1}\rVert\leq 1$ 的矩阵。

- 与满足 $\lVert{\mathbf{A}}\rVert\leq 1$ 的矩阵 ${\mathbf{A}}$ 做矩阵乘法<sup>3</sup>，结果如下：
	$$
	{\mathbf{A}}{{\mathbf{X}}}_{t}+{\epsilon}^{\prime}={\mathbf{A}}{{\mathbf{X}}}_{t}^{*}+{\epsilon}_{t}{\mathbf{A}}{\mathbf{M}}_{t}+{\epsilon}^{\prime}{\mathbf{M}}^{\prime}={{\mathbf{X}}}_{t+1}^{*}+({\epsilon}_{t}+{\epsilon}^{\prime}){\mathbf{M}}_{t+1}
	$$
	其中 ${\epsilon}^{\prime}$ 由我们在设计函数块时所用的常数控制，${\mathbf{M}}_{t+1}$ 是某个满足 $\lVert{\mathbf{M}}_{t+1}\rVert\leq 1$ 的矩阵。若此时 ${\epsilon}^{\prime}<\dfrac{{\epsilon}}{T}$，我们的结论成立。
- 读写操作会带来如下误差
	$$
	{\mathbf{X}}_{t}{\mathbf{P}}={{\mathbf{X}}}_{t}{\mathbf{P}}^{*}+{\epsilon}^{\prime}{\mathbf{M}}^{\prime}={{\mathbf{X}}}_{t}^{*}{\mathbf{P}}^{*}+{\epsilon}_{t}{\mathbf{M}}_{t}{\mathbf{P}}^{*}+{\epsilon}^{\prime}{\mathbf{M}}^{\prime}
	$$
	注意如同之前，由于 $\lVert{\mathbf{M}}^{\prime}\rVert\leq 1$ 且 $\lVert{\mathbf{M}}_{t}{\mathbf{P}}^{*}\rVert\leq 1$，于是有 ${{\mathbf{X}}}_{t+1}={\mathbf{X}}_{t}{\mathbf{P}}={{\mathbf{X}}}_{t+1}^{*}+{\epsilon}_{t+1}{\mathbf{M}}_{t+1}$，其中 ${\epsilon}_{t+1}={\epsilon}_{t}+{\epsilon}^{\prime}$。只要再有 ${\epsilon}^{\prime}\leq\dfrac{{\epsilon}}{T}$，结论即成立。
- 函数逼近的结论同理可得。

## 附录 C　SUBLEQ 是图灵完备的

本附录说明，我们对原始 SUBLEQ 指令 [^18] 略作限制后的版本确实也是图灵完备的。为此我们使用同属图灵完备的 Minsky 机。一台 Minsky 机由若干寄存器与一张指令表构成，其中每条指令都是下面两种之一：

- add(a)：$\texttt{mem}[a]:=\texttt{mem}[a]+1$，转到下一条指令。
- sub(a, n)：若 $\texttt{mem}[a]==0$，转到指令 $n$；否则 $\texttt{mem}[a]:=\texttt{mem}[a]-1$，转到下一条指令。

给定一段用上述语言写成的程序，我们把它翻译成等价的、用我们的 SUBLEQ 语言写成的程序。为此，我们初始化三个固定位置/寄存器 $c_{-1},c_{0}$ 与 $c_{+1}$，使 $\texttt{mem}[c_{-1}]:=-1$、$\texttt{mem}[c_{0}]:=0$、$\texttt{mem}[c_{+1}]:=+1$；另有一个额外的寄存器 $\texttt{mem}[b]$。我们逐条翻译程序指令。假设前 $i-1$ 条指令已翻译完毕，令 $j-1$ 为最后一条（已翻译的）SUBLEQ 指令的编号，即下一条 SUBLEQ 指令的编号为 $j$。那么对 Minsky 机语言中的第 $i$ 条指令，我们按下述方式翻译：

- 情形 1：Minsky 机程序的第 $i$ 条指令是 $\texttt{add}(a)$。它等价于 $\texttt{SUBLEQ}(a,c_{-1},j+1)$，因此我们程序中的第 $j$ 条就是 $\texttt{SUBLEQ}(a,c_{-1},j+1)$。
- 情形 2：Minsky 机程序的第 $i$ 条指令是 $\texttt{sub}(a,n)$。它等价于下面这 5 条 SUBLEQ 指令构成的序列。

**算法 13　$\texttt{sub}(a,n)$ 的翻译**

```
指令 j:     SUBLEQ(b, b, j+1)
指令 j+1:   SUBLEQ(b, a, j+3)
指令 j+2:   SUBLEQ(a, c_{+1}, j+5)
指令 j+3:   SUBLEQ(a, c_0, n')
指令 j+4:   SUBLEQ(a, c_{+1}, j+5)
```

这里 $n^{\prime}$ 是 Minsky 机程序第 $n$ 条指令翻译后的指令编号，它可以由第 $n$ 条指令之前的 add 与 sub 指令数目算出。上面的正确性可以通过考察三种情形来验证：$\texttt{mem}[a]\geq 1$、$\texttt{mem}[a]\leq-1$ 与 $\texttt{mem}[a]=0$。

（译者注：原文此处的算法 13 在 arXiv HTML 导出稿中被拍成了普通文本且丢了首行，本译稿依据 PDF 版逐行重建。）

## 附录 D　单指令集

每条指令由如下元组构成：$({{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b},{{\mathbf{p}}}_{c},{{\mathbf{p}}}_{\text{flag}},{{\mathbf{p}}}_{m},{{\mathbf{p}}}_{p})$，它执行：

1. $mem[c]=f_{m}(mem[a],mem[b])$
2. if $mem[\text{flag}]_{(0,0)}\leq 0$ goto instruction $p$

这里位置 $a,b,c$ 可以是标量、$d$ 维向量或 $d\times d$ 矩阵，而 $\texttt{mem}[\text{flag}]_{(0,0)}$ 在 $\texttt{mem}[\text{flag}]$ 是向量/矩阵时为它的第 1 个元素，若为标量则就是 $\texttt{mem}[{\text{flag}}]$ 本身。

这可以用下面几步实现（每一步可以各用 Transformer 的一层）：

每轮迭代开始时，暂存区里存放着指向下一条指令的指针 ${{\mathbf{p}}}_{t}$。

1. 把命令 $({{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b},{{\mathbf{p}}}_{c},{{\mathbf{p}}}_{\text{flag}},{{\mathbf{p}}}_{p},{{\mathbf{p}}}_{m})$ 从所在位置读到暂存区。
2. 把位置 $a,b$ 处的 $d\times d$ 数据复制到暂存内存 $scratchMem$（即便实际是标量或向量，也按 $d\times d$ 处理，由 $f_{m}$ 的实现来分辨）。
3. 用前馈层把数据复制到第 $i$ 个函数行块。
4. 到达正确的行块后，计算 $f_{m}(\texttt{mem}[a],\texttt{mem}[b])$。
5. 前馈层把数据从第 $i$ 个行块复制回暂存内存 $scratchMem$。
6. 把结果从暂存内存写入 ${{\mathbf{p}}}_{c}$。
7. 若 $\texttt{mem}[{\text{flag}}]_{(0,0)}\leq 0$，把 ${{\mathbf{p}}}_{p}$ 存入暂存区；否则存入 ${{\mathbf{p}}}_{t+1}$。

![图 7](imgs/arxiv-2301-13196/fig7.png)

图 7：输入 ${\mathbf{X}}$ 的结构。

（译者注：原文图 7 与图 6 为同一张架构图 `Unified_Framework_rev.png`，PDF 中两处引用同一个图像对象，内容完全相同。本译稿照原样呈现，未作合并。）

输入 ${{\mathbf{X}}}$ 的结构如图 7 所示。它有 $n$ 列、$O(Md+\log n)$ 行，被划分成 3 个列块：暂存区块、内存块与指令块。内存块是存储区，所有变量都存放在这里。每个变量可以是标量、向量或矩阵，只要其行数不超过 $d$。例如，若某个变量是 $d\times d$ 矩阵，它存放在该块中 $d$ 个连续的列里，每列长度为 $d$。该变量的地址就是它第一列在输入 ${{\mathbf{X}}}$ 中的列索引。指令块存放指令，每条指令是如下形式的向量

$$
{\bm{c}}=\begin{bmatrix}{{\mathbf{p}}}_{a}\\
{{\mathbf{p}}}_{b}\\
{{\mathbf{p}}}_{c}\\
{{\mathbf{p}}}_{m}\\
{{\mathbf{p}}}_{\text{flag}}\\
{{\mathbf{p}}}_{p}\\
d_{h}\\
d_{w}\\
b_{\text{mask}}^{(1)}\\
b_{\text{mask}}^{(2)}\\
b_{\text{mask}}^{(3)}\end{bmatrix},
$$

它编码如下逻辑：

$$
\texttt{mem}[c]=f_{m}(\texttt{mem}[a],\texttt{mem}[b])\quad;\quad\text{if }\texttt{mem}[\text{flag}]\leq 0\text{ goto instruction }p.
$$

${{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b},{{\mathbf{p}}}_{c},{{\mathbf{p}}}_{p},$ 与 ${{\mathbf{p}}}_{\text{flag}}$ 都是 $\pm 1$ 二进制向量，分别指向位置 $a,b,c,p$ 与 flag。它们就是整数 $a,b,c,p$ 与 flag 的二进制表示，因此各自长度为 $\log_{2}n$。类似地，${{\mathbf{p}}}_{m}$ 是整数 $m$ 的二进制向量表示，长度为 $\log_{2}M$，其中 $M$ 是我们实现的函数数目。$b_{\text{mask}}$ 是把输出写回内存时用到的掩码位。

暂存区有 $s$ 列。长度 $s$ 取决于函数块运行所需的最大列数：对标量与向量函数可以小到 $O(1)$，对矩阵函数为 $O(d)$，若 $M$ 个函数中包含矩阵向量化之类，则可以大到 $O(d^{2})$。暂存区由以下部分组成：

- 程序计数器是一个 $\log_{2}n$ 行、$s$ 列的行块，形如：
	$$
	\begin{bmatrix}{{\mathbf{p}}}_{i}&{{\mathbf{p}}}_{i}&\cdots&{{\mathbf{p}}}_{i}.\end{bmatrix}
	$$
	它表示当前程序计数器指向第 $i$ 条指令。据此，第 $i$ 条指令被读入"当前指令"行块的全部 $s$ 列。
- 当前指令行块有 $O(\log n)$ 行、$s$ 列，读入之后每列最初都含第 $i$ 条指令。随后，各列中的指令会按列索引稍作修改，以便读出指令中所指向的内存块。这些内存块被读入"暂存内存"。
- 暂存内存是一处临时位置：数据先从内存列块读到这里，再依据指令中的函数索引编码 ${{\mathbf{p}}}_{m}$ 送到对应函数的函数块。
- 编码行块有 $O(\log n)$ 行、$n$ 列，用来索引输入 ${{\mathbf{X}}}$ 的每一列。它含有每一列列索引的 $\pm 1$ 二进制向量编码。该行块的细节稍后说明。
- 函数块是定制的 Transformer 块，可以"即插即用"地加入统一注意力计算机，取决于用户希望这台计算机具备哪些"基本"函数。

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc|ccc|ccc}{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\mathbf{z}}_{s+1}&\dots&{\mathbf{z}}_{m+s}&\begin{bmatrix}{\bm{c}}_{m+s+1}\\
{\bm{0}}\end{bmatrix}&\dots&\begin{bmatrix}{\bm{c}}_{n}\\
{\bm{0}}\end{bmatrix}\\
\hline\cr{{\mathbf{p}}}_{t}&{{\mathbf{p}}}_{t}&\dots&{{\mathbf{p}}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{c}}_{t}^{1}&{\bm{c}}_{t}^{2}&\dots&{\bm{c}}_{t}^{s}&*&\dots&*&*&\dots&*\\
\hline\cr{\mathbf{z}}_{a_{t}}^{1}&{\mathbf{z}}_{a_{t}}^{2}&\dots&{\mathbf{z}}_{a_{t}}^{s}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{\mathbf{z}}_{b_{t}}^{1}&{\mathbf{z}}_{b_{t}}^{2}&\dots&{\mathbf{z}}_{b_{t}}^{s}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
{\mathbf{z}}_{c_{t}}^{1}&{\mathbf{z}}_{c_{t}}^{2}&\dots&{\mathbf{z}}_{c_{t}}^{s}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{m+s}&{{\mathbf{p}}}_{m+s+1}&\dots&{{\mathbf{p}}}_{n}\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2}&\dots&{{\mathbf{p}}}_{s}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
\hline\cr\hline\cr\text{f}_{1}\texttt{mem}&\dots&\dots&\dots&*&\dots&*&\dots&*\\
\vdots&\vdots&\vdots&\vdots&\vdots&\vdots&\vdots&\dots&*\\
\text{f}_{M}\texttt{mem}&\dots&\dots&\dots&*&\dots&*&\dots&*\\
\end{array}\right]
$$

### D.1 步骤 1

这一步要把程序计数器 ${{\mathbf{p}}}_{t}$ 所指的第 $t$ 条指令复制到暂存区的当前指令块。记该指令为 ${\bm{c}}_{t}$，其中

$$
{\bm{c}}_{t}=\begin{bmatrix}{{\mathbf{p}}}_{a_{t}}\\
{{\mathbf{p}}}_{b_{t}}\\
{{\mathbf{p}}}_{c_{t}}\\
{{\mathbf{p}}}_{\text{flag}_{t}}\\
{{\mathbf{p}}}_{p_{t}}\\
{{\mathbf{p}}}_{m_{t}}\\
d_{h}\\
d_{w}\\
b_{\text{mask}}^{(1)}\\
b_{\text{mask}}^{(2)}\\
b_{\text{mask}}^{(3)}\end{bmatrix}
$$

就这一步而言，我们只考虑矩阵 ${\mathbf{X}}$ 中如下相关的行子集：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc|ccc|ccc}{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&*&*&\dots&{\bm{c}}_{m+s+1}&\dots&{\bm{c}}_{n}\\
\hline\cr{{\mathbf{p}}}_{t}&{{\mathbf{p}}}_{t}&\dots&{{\mathbf{p}}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{c}}_{t}^{1}&{\bm{c}}_{t}^{2}&\dots&{\bm{c}}_{t}^{s}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{m+s}&{{\mathbf{p}}}_{m+s+1}&\dots&{{\mathbf{p}}}_{n}\end{array}\right]
$$

其余各行在此操作中既不会被用到也不会被改动：我们只需把所有头的 ${{\mathbf{K}}},{{\mathbf{V}}},{{\mathbf{Q}}}$ 矩阵中对应行置 0，并让前馈层原样传递这些行。

每条命令开始执行时，当前指令行块为空，于是输入形如

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc|ccc|ccc}*&*&\dots&*&*&*&\dots&{\bm{c}}_{m+s+1}&\dots&{\bm{c}}_{n}\\
\hline\cr{{\mathbf{p}}}_{t}&{{\mathbf{p}}}_{t}&\dots&{{\mathbf{p}}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&*\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{m+s}&{{\mathbf{p}}}_{m+s+1}&\dots&{{\mathbf{p}}}_{n}\end{array}\right]
$$

接着，考虑一个具有如下 ${{\mathbf{K}}},{{\mathbf{Q}}},{{\mathbf{V}}}$ 矩阵的注意力头：

$$
{{\mathbf{K}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\mathbf{I}}\\
\end{bmatrix},{{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}&{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
\end{bmatrix},{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\mathbf{I}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
$$

这将得到

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc|ccc|ccc}*&*&\dots&*&*&*&\dots&{\bm{c}}_{m+s+1}&\dots&{\bm{c}}_{n}\\
\hline\cr{{\mathbf{p}}}_{t}&{{\mathbf{p}}}_{t}&\dots&{{\mathbf{p}}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{c}}_{t}&{\bm{c}}_{t}&\dots&{\bm{c}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{m+s}&{{\mathbf{p}}}_{m+s+1}&\dots&{{\mathbf{p}}}_{n}\end{array}\right].
$$

我们把引理 16 用于行块

$$
\left[\begin{array}[]{cccc|ccc|ccc}{\bm{c}}_{t}&{\bm{c}}_{t}&\dots&{\bm{c}}_{t}&*&\dots&*&*&\dots&*\\
{{\mathbf{p}}}_{1}&{{\mathbf{p}}}_{2}&\dots&{{\mathbf{p}}}_{s}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\end{array}\right]
$$

以构造前馈层，把 ${\bm{c}}_{t}$ 转换为 ${\bm{c}}_{t}^{i}$，其中

$$
{\bm{c}}_{t}^{i}=\begin{bmatrix}{{\mathbf{p}}}_{a_{t}+i}\\
{{\mathbf{p}}}_{b_{t}+i-d}\\
{{\mathbf{p}}}_{c_{t}+i-2d}\\
{{\mathbf{p}}}_{\text{flag}_{t}}\\
{{\mathbf{p}}}_{p_{t}}\\
{{\mathbf{p}}}_{m_{t}}\\
d_{\text{h}}\\
d_{\text{w}}\\
b_{\text{mask}}^{(1)}=1_{(i\leq d_{w})}\\
b_{\text{mask}}^{(2)}=1_{(i>d)}+1_{(i\leq d+d_{w})}-1\\
b_{\text{mask}}^{(3)}=1_{(i>2d)}+1_{(i\leq 2d+d_{w})}-1\end{bmatrix}.
$$

注意最后三个元素可以用如下 ReLU 构造：

$$
\begin{aligned}
b_{\text{mask}}^{(1)}&={\textsf{ReLU}}(2d+d_{w}-i+1)-{\textsf{ReLU}}(2d+d_{w}-i)\\
b_{\text{mask}}^{(2)}&={\textsf{ReLU}}(i-d)-{\textsf{ReLU}}(i-d-1)+{\textsf{ReLU}}(d+d_{\text{w}}-i+1)-{\textsf{ReLU}}(d+d_{w}-i)-1\\
b_{\text{mask}}^{(3)}&={\textsf{ReLU}}(i-2d)-{\textsf{ReLU}}(i-2d-1)+{\textsf{ReLU}}(2d+d_{w}-i+1)-{\textsf{ReLU}}(2d+d_{\text{w}}-i)-1.
\end{aligned}
$$

（译者注：$b_{\text{mask}}^{(1)}$ 的 ReLU 式子与上面 ${\bm{c}}_{t}^{i}$ 中 $b_{\text{mask}}^{(1)}=1_{(i\leq d_{w})}$ 的定义不一致——前者在 $i\leq 2d+d_w$ 时为 1。原文如此，照原样保留。）

本步结束时，我们得到：

$$
{{\mathbf{X}}}=\left[\begin{array}[]{cccc|ccc|ccc}{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&*&*&\dots&{\bm{c}}_{m+s+1}&\dots&{\bm{c}}_{n}\\
\hline\cr{{\mathbf{p}}}_{t}&{{\mathbf{p}}}_{t}&\dots&{{\mathbf{p}}}_{t}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{c}}_{t}^{0}&{\bm{c}}_{t}^{1}&\dots&{\bm{c}}_{t}^{s}&*&\dots&*&*&\dots&*\\
\hline\cr{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s+1}&\dots&{{\mathbf{p}}}_{m+s}&{{\mathbf{p}}}_{m+s+1}&\dots&{{\mathbf{p}}}_{n}\end{array}\right],
$$

### D.2 步骤 2

使用三个头，分别对应 ${{\mathbf{p}}}_{a},{{\mathbf{p}}}_{b}$ 与 ${{\mathbf{p}}}_{c}$。

利用向量 ${{\mathbf{p}}}_{a_{t}+i},{{\mathbf{p}}}_{b_{t}+i-d}$ 与 ${{\mathbf{p}}}_{c_{t}+i-2d}$，我们（各用一个头、采用与上一步类似的手法）复制数据，在暂存内存中得到

$$
\left[\begin{array}[]{ccccccccc|ccc|ccc}{\mathbf{z}}_{a_{t}}&\dots&{\mathbf{z}}_{a_{t}+d}&*&\dots&*&*&\dots&*&*&\dots&*&*&\dots&*\\
&\dots&*&{\mathbf{z}}_{b_{t}}&\dots&{\mathbf{z}}_{b_{t}+d}&*&\dots&*&*&\dots&*&*&\dots&*\\
&\dots&*&*&\dots&*&{\mathbf{z}}_{c_{t}}&\dots&{\mathbf{z}}_{c_{t}+s-2d}&*&\dots&*&*&\dots&*\\
\end{array}\right]
$$

借助 ${\bm{c}}_{t}^{i}$ 末尾的掩码位，得到

$$
\left[\begin{array}[]{cccccccccccc|cc|cc}{\mathbf{z}}_{a_{t}}&\dots&{\mathbf{z}}_{a_{t}+d_{\text{w}}-1}&{\bm{0}}&{\mathbf{z}}_{b_{t}}&\dots&{\mathbf{z}}_{b_{t}+d_{\text{w}}-1}&{\bm{0}}&{\mathbf{z}}_{c_{t}}&\dots&{\mathbf{z}}_{c_{t}+d_{\text{w}}-1}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&\dots\\
{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&\dots\\
{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&\dots\\
\end{array}\right]
$$

$$
\begin{aligned}
{\mathbf{z}}_{i}[1:d]&={\textsf{ReLU}}({\mathbf{z}}_{i}[1:d]-C(1-b_{\text{mask}}^{(1)}){\bm{1}})-{\textsf{ReLU}}(-{\mathbf{z}}_{i}[1:d]-C(1-b_{\text{mask}}^{(1)}){\bm{1}})\\
&\quad+{\textsf{ReLU}}({\mathbf{z}}_{i}[d+1:2d]-C(1-b_{\text{mask}}^{(2)}){\bm{1}})-{\textsf{ReLU}}(-{\mathbf{z}}_{i}[d+1:2d]-C(1-b_{\text{mask}}^{(1)}){\bm{1}})\\
&\quad+{\textsf{ReLU}}({\mathbf{z}}_{i}[2d+1:3d]-C(1-b_{\text{mask}}^{(1)}){\bm{1}})-{\textsf{ReLU}}(-{\mathbf{z}}_{i}[2d+1:3d]-C(1-b_{\text{mask}}^{(1)}){\bm{1}}),
\end{aligned}
$$

$$
{\mathbf{z}}_{i}[d+1:3d]={\bm{0}},
$$

其中 $C$ 是一个大的正常数。

（译者注：上面这组式子里，第二、三项的掩码分别应为 $b_{\text{mask}}^{(2)}$、$b_{\text{mask}}^{(3)}$，原文三处都写成 $b_{\text{mask}}^{(1)}$，照原样保留。）

用同样的掩码位，我们也把含 $c$ 输出数据指针的那一行做掩码：

$$
\left[\begin{array}[]{cccccccccccc|ccc|ccc}{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{c_{t}}&\dots&{{\mathbf{p}}}_{c_{t}+d_{w}-1}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
\end{array}\right]
$$

### D.3 步骤 3

如下前馈 ReLU 层可以把数据搬到正确的函数块：

$$
\begin{aligned}
\text{f}_{k}\texttt{mem}[1:d_{h}]&=({\textsf{ReLU}}({\mathbf{z}}[1:d_{h}]-C((1-b_{\text{mask}}^{(1)}-b_{\text{mask}}^{(2)}){\bm{1}}+\log M-{{\mathbf{p}}}_{k}^{\top}{{\mathbf{p}}}_{m}))\\
&\qquad-{\textsf{ReLU}}(-{\mathbf{z}}[1:d_{h}]-C((1-b_{\text{mask}}^{(1)}-b_{\text{mask}}^{(2)}){\bm{1}}+\log M-{{\mathbf{p}}}_{k}^{\top}{{\mathbf{p}}}_{m}))),
\end{aligned}
$$

其中 $C$ 是一个大的正常数。

### D.4 步骤 4

$M$ 个函数各自拥有注意力头，它们是各自基于 Transformer 的函数块的副本。注意力之后的结果被写回各自的行块。由于行块彼此分离，各基于 Transformer 的函数块的前馈层也会并行工作，把最终结果存入各自的行块。

### D.5 步骤 5

与步骤 3 类似，我们用如下前馈 ReLU 层把数据从函数块搬回暂存内存

$$
\begin{aligned}
{\mathbf{z}}[1:d_{h}]&={\mathbf{z}}[1:d_{h}]+\sum_{k=1}^{M}\left({\textsf{ReLU}}((\text{f}_{k}\texttt{mem}[1:d_{h}]-{\mathbf{z}}[1:d_{h}])-C((1-b_{\text{mask}}^{(3)}){\bm{1}}+\log M-{{\mathbf{p}}}_{k}^{\top}{{\mathbf{p}}}_{m}))\right.\\
&\left.\qquad-{\textsf{ReLU}}(-(\text{f}_{k}\texttt{mem}[1:d_{h}]-{\mathbf{z}}[1:d_{h}])-C((1-b_{\text{mask}}^{(3)}){\bm{1}}+\log M-{{\mathbf{p}}}_{k}^{\top}{{\mathbf{p}}}_{m}))\right),
\end{aligned}
$$

其中 $C$ 是一个大的正常数。

### D.6 步骤 6

这一步我们关注编码行块、内存存储行块以及输入中的如下几行（见式 (D.2)、(D.2)）：

$$
\left[\begin{array}[]{cccccccccccc|ccc|ccc}{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\mathbf{z}}_{s+1}&\dots&{\mathbf{z}}_{m+s}&\begin{bmatrix}{\bm{c}}_{m+s+1}\\
{\bm{0}}\end{bmatrix}&\dots&\begin{bmatrix}{\bm{c}}_{n}\\
{\bm{0}}\end{bmatrix}\\
\hline\cr{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\mathbf{z}}_{c_{t}}^{\text{new}}&\dots&{\mathbf{z}}_{c_{t}+d_{w}}^{\text{new}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
\hline\cr{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{c_{t}}&\dots&{{\mathbf{p}}}_{c_{t}+d_{w}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}\\
\hline\cr{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{{\mathbf{p}}}_{s}&\dots&{{\mathbf{p}}}_{m-1}&{{\mathbf{p}}}_{m}&\dots&{{\mathbf{p}}}_{n-1}\\
\end{array}\right]
$$

（译者注：原文此处交叉引用写作"见 (D.2)、(D.2)"，两处编号相同，应为本附录前两个式子；导出稿未能保留原编号，照原样保留。）

我们如下设置键与查询权重矩阵：

$$
{{\mathbf{K}}}={{\mathbf{Q}}}=\begin{bmatrix}{\bm{0}}\\
{\bm{0}}\\
{\mathbf{I}}\\
{\mathbf{I}}\end{bmatrix}.
$$

$$
{{\mathbf{V}}}=\begin{bmatrix}{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\mathbf{I}}&{\mathbf{I}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\\
{\bm{0}}&{\bm{0}}&{\bm{0}}&{\bm{0}}\end{bmatrix}
$$

$$
\begin{aligned}
{{\mathbf{V}}}{{\mathbf{X}}}\sigma_{\text{S}}(({{\mathbf{K}}}{{\mathbf{X}}})^{\top}{{\mathbf{Q}}}{{\mathbf{X}}})
&=\left[\begin{array}[]{ccccc|cccccccc|c}\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&\dots\\
\hline\cr\dots&\frac{{\bm{d}}_{c_{t}}^{\text{new}}+{\bm{d}}_{c_{t}}}{2}&\dots&\frac{{\bm{d}}_{c_{t}+d_{w}}^{\text{new}}+{\bm{d}}_{c_{t}+d_{w}}}{2}&\dots&{\bm{d}}_{0}&\dots&{\bm{d}}_{c_{t}-1}&\frac{{\bm{d}}_{c_{t}}^{\text{new}}+{\bm{d}}_{c_{t}}}{2}&\dots&\frac{{\bm{d}}_{c_{t}+d_{w}}^{\text{new}}+{\bm{d}}_{c_{t}+d_{w}}}{2}&{\bm{d}}_{c_{t}+d_{w}+1}&\dots&\dots\\
\hline\cr\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&\dots\\
\hline\cr\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&{\bm{0}}&{\bm{0}}&\dots&\dots\end{array}\right]
\end{aligned}
$$

最后，我们仿照引理 3 的证明用前馈层把 $[{\bm{d}}_{c_{t}}^{\text{new}}\;\dots\;{\bm{d}}_{c_{t}+d_{w}}^{\text{new}}]$ 写回正确的行。

### D.7 步骤 7

这一步与 4.3 节完全相同。

## 附录 E　计算器

###### 引理 21.

给定两个常数 $\epsilon,\delta\in[0,1]$，存在一个带阈值激活、隐层有 $d$ 个激活的单隐层神经网络 $f$，使得

$$
\forall x\in\left[-C,-\delta\right]\cup\left[\delta,C\right],\left|f(x)-\frac{1}{x}\right|\leq\epsilon,
$$

只要 $d=\Omega(\frac{\log(1/(\epsilon\delta))}{\epsilon\delta}+\log C)$。

###### 证明.

我们把 $[\delta,C]$ 划分成如下区间

$$
[\delta,\delta(1+\epsilon\delta)),[\delta(1+\epsilon\delta),\delta(1+\epsilon\delta)(1+\epsilon\delta(1+\epsilon\delta)))\dots,[a_{i},a_{i}(1+\epsilon a_{i})),\dots,
$$

也就是说，若某区间始于 $a$，则止于 $a(1+\epsilon a)$。注意对任意 $x\in[a_{i},a_{i}(1+\epsilon a_{i}))$

$$
\begin{aligned}
\left|\frac{1}{x}-\frac{1}{a_{i}}\right|
&=\frac{1}{a_{i}}-\frac{1}{x}\\
&<\frac{1}{a_{i}}-\frac{1}{a_{i}(1+\epsilon a_{i})}\\
&=\frac{\epsilon}{1+\epsilon a_{i}}<\epsilon.
\end{aligned}
$$

因此，形如 $\frac{1}{a_{i}}1_{x\geq a_{i}}-\frac{1}{a_{i}}1_{x<a_{i}(1+\epsilon a_{i})}$ 的两个输出激活，就可以在 $[a_{i},a_{i}(1+\epsilon a_{i}))$ 上逼近 $\frac{1}{x}$。

于是，剩下的就是算出这类区间的数目，据此得到隐层中输出激活的个数。为此，若第 $i$ 个区间始于 $a_{i}$，则

$$
a_{i}=a_{i-1}(1+\epsilon a_{i-1})\geq a_{i-1}(1+\epsilon\delta)=\delta(1+\epsilon\delta)^{i-2}.
$$

于是

$$
\forall i\geq 2+\frac{\log 1/(\epsilon\delta)}{\log(1+\epsilon\delta)},a_{i}\geq\frac{1}{\epsilon}.
$$

注意到对 $\epsilon,\delta\in[0,1]$ 有 $\log(1+\epsilon\delta)>\frac{\epsilon\delta}{2}$，我们得到

$$
\forall i\geq 2+\frac{2\log 1/(\epsilon\delta)}{\epsilon\delta},a_{i}\geq 1.
$$

一旦 $a_{i}\geq\frac{1}{\epsilon}$，再划分到 $C$ 所需区间数为 $O(\log C)$，如下所示：

$$
a_{j}=a_{j-1}(1+\epsilon a_{j-1})\geq a_{j-1}\left(1+\epsilon\frac{1}{\epsilon}\right)=2a_{j-1}.
$$

因此，所需区间总数为 $O(\frac{\log(1/(\epsilon\delta))}{\epsilon\delta}+\log C)$。

在 $[-C,-\delta]$ 上，我们也可以用同样多的输出激活类似地逼近 $1/x$。∎

###### 引理 22.

给定 $\epsilon\in[0,1]$，存在一个带阈值激活、隐层有 $d$ 个激活的单隐层神经网络 $f$，使得

$$
\forall x\in\left[0,C\right],\left|f(x)-\sqrt{x}\right|\leq\epsilon,
$$

只要 $d=\Omega(\frac{\sqrt{C}}{\epsilon})$。

###### 证明.

我们把 $[0,C]$ 划分成如下区间

$$
[0,\epsilon^{2})),[\epsilon^{2},4\epsilon^{2})\dots,[i^{2}\epsilon^{2},(i+1)^{2}\epsilon^{2}),\dots.
$$

注意对任意 $x\in[i^{2}\epsilon^{2},(i+1)^{2}\epsilon^{2})$

$$
|\sqrt{x}-\sqrt{i^{2}\epsilon^{2}}|<\sqrt{(i+1)^{2}\epsilon^{2}}-\sqrt{i^{2}\epsilon^{2}}=\epsilon.
$$

因此，形如 $i\epsilon 1_{x\geq i^{2}\epsilon^{2}}-i\epsilon 1_{x<(i+1)^{2}\epsilon^{2}}$ 的两个输出激活，就可以在 $[i^{2}\epsilon^{2},(i+1)^{2}\epsilon^{2})$ 上逼近 $\sqrt{x}$。

于是，剩下的就是算出这类区间的数目，据此得到隐层中输出激活的个数。容易看出所需区间总数为 $\frac{\sqrt{C}}{\epsilon}$。∎

（译者注：原文把 $[0,\epsilon^{2})$ 写成了 $[0,\epsilon^{2}))$，多了一个右括号，照原样保留。）

## 参考文献

[^1]: Ekin Akyürek, Dale Schuurmans, Jacob Andreas, Tengyu Ma, and Denny Zhou. What learning algorithm is in-context learning? investigations with linear models. *arXiv preprint arXiv:2211.15661*, 2022.

[^2]: A.R. Barron. Universal approximation bounds for superpositions of a sigmoidal function. *IEEE Transactions on Information Theory*, 39(3):930–945, 1993. doi: 10.1109/18.256500.

[^3]: Tom Brown, Benjamin Mann, Nick Ryder, Melanie Subbiah, Jared D Kaplan, Prafulla Dhariwal, Arvind Neelakantan, Pranav Shyam, Girish Sastry, Amanda Askell, et al. Language models are few-shot learners. *Advances in neural information processing systems*, 33:1877–1901, 2020.

[^4]: François Charton. Linear algebra with transformers. *arXiv preprint arXiv:2112.01898*, 2021.

[^5]: Aakanksha Chowdhery, Sharan Narang, Jacob Devlin, Maarten Bosma, Gaurav Mishra, Adam Roberts, Paul Barham, Hyung Won Chung, Charles Sutton, Sebastian Gehrmann, et al. Palm: Scaling language modeling with pathways. 2022.

[^6]: Hyung Won Chung, Le Hou, Shayne Longpre, Barret Zoph, Yi Tay, William Fedus, Eric Li, Xuezhi Wang, Mostafa Dehghani, Siddhartha Brahma, et al. Scaling instruction-finetuned language models. *arXiv preprint arXiv:2210.11416*, 2022.

[^7]: Ishita Dasgupta, Andrew K Lampinen, Stephanie CY Chan, Antonia Creswell, Dharshan Kumaran, James L McClelland, and Felix Hill. Language models show human-like content effects on reasoning. *arXiv preprint arXiv:2207.07051*, 2022.

[^8]: Mostafa Dehghani, Stephan Gouws, Oriol Vinyals, Jakob Uszkoreit, and Łukasz Kaiser. Universal transformers. *arXiv preprint arXiv:1807.03819*, 2018.

[^9]: Alexey Dosovitskiy, Lucas Beyer, Alexander Kolesnikov, Dirk Weissenborn, Xiaohua Zhai, Thomas Unterthiner, Mostafa Dehghani, Matthias Minderer, Georg Heigold, Sylvain Gelly, et al. An image is worth 16x16 words: Transformers for image recognition at scale. In *International Conference on Learning Representations*, 2020.

[^10]: Esolangs. Subleq. URL [https://esolangs.org/wiki/Subleq](https://esolangs.org/wiki/Subleq).

[^11]: Shivam Garg, Dimitris Tsipras, Percy Liang, and Gregory Valiant. What can transformers learn in-context? a case study of simple function classes. In *Advances in Neural Information Processing Systems*, 2022.

[^12]: DeLesley Hutchins, Imanol Schlag, Yuhuai Wu, Ethan Dyer, and Behnam Neyshabur. Block-recurrent transformers. *arXiv preprint arXiv:2203.07852*, 2022.

[^13]: Jacob Devlin Ming-Wei Chang Kenton and Lee Kristina Toutanova. Bert: Pre-training of deep bidirectional transformers for language understanding. In *Proceedings of NAACL-HLT*, pages 4171–4186, 2019.

[^14]: Salman Khan, Muzammal Naseer, Munawar Hayat, Syed Waqas Zamir, Fahad Shahbaz Khan, and Mubarak Shah. Transformers in vision: A survey. *ACM computing surveys (CSUR)*, 54(10s):1–41, 2022.

[^15]: Aitor Lewkowycz, Anders Andreassen, David Dohan, Ethan Dyer, Henryk Michalewski, Vinay Ramasesh, Ambrose Slone, Cem Anil, Imanol Schlag, Theo Gutman-Solo, et al. Solving quantitative reasoning problems with language models. *arXiv preprint arXiv:2206.14858*, 2022.

[^16]: David Lindner, János Kramár, Matthew Rahtz, Thomas McGrath, and Vladimir Mikulik. Tracr: Compiled transformers as a laboratory for interpretability. *arXiv preprint arXiv:2301.05062*, 2023.

[^17]: Bingbin Liu, Jordan T Ash, Surbhi Goel, Akshay Krishnamurthy, and Cyril Zhang. Transformers learn shortcuts to automata. *arXiv preprint arXiv:2210.10749*, 2022.

[^18]: Farhad Mavaddat and Behrooz Parhami. Urisc: the ultimate reduced instruction set computer. *International Journal of Electrical Engineering Education*, 25(4):327–334, 1988.

[^19]: William Merrill, Ashish Sabharwal, and Noah A Smith. Saturated transformers are constant-depth threshold circuits. *Transactions of the Association for Computational Linguistics*, 10:843–856, 2022.

[^20]: Maxwell Nye, Anders Johan Andreassen, Guy Gur-Ari, Henryk Michalewski, Jacob Austin, David Bieber, David Dohan, Aitor Lewkowycz, Maarten Bosma, David Luan, et al. Show your work: Scratchpads for intermediate computation with language models. 2021.

[^21]: Dmytro Perekrestenko, Philipp Grohs, Dennis Elbrächter, and Helmut Bölcskei. The universal approximation power of finite-width deep relu networks. *arXiv preprint arXiv:1806.01528*, 2018.

[^22]: Jorge Pérez, Pablo Barceló, and Javier Marinkovic. Attention is turing-complete. *Journal of Machine Learning Research*, 22(75):1–35, 2021. URL [http://jmlr.org/papers/v22/20-302.html](http://jmlr.org/papers/v22/20-302.html).

[^23]: Jorge Pérez, Javier Marinković, and Pablo Barceló. On the turing completeness of modern neural network architectures, 2019. URL [https://arxiv.org/abs/1901.03429](https://arxiv.org/abs/1901.03429).

[^24]: Zhiqiang Shen, Zechun Liu, and Eric Xing. Sliced recursive transformer. In *European Conference on Computer Vision*, pages 727–744. Springer, 2022.

[^25]: Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N Gomez, Łukasz Kaiser, and Illia Polosukhin. Attention is all you need. *Advances in neural information processing systems*, 30, 2017.

[^26]: Johannes von Oswald, Eyvind Niklasson, Ettore Randazzo, João Sacramento, Alexander Mordvintsev, Andrey Zhmoginov, and Max Vladymyrov. Transformers learn in-context by gradient descent. *arXiv preprint arXiv:2212.07677*, 2022.

[^27]: Colin Wei, Yining Chen, and Tengyu Ma. Statistically meaningful approximation: a case study on approximating turing machines with transformers. *Advances on Neural Information Processing Systems (NeurIPS)*, 2022a.

[^28]: Jason Wei, Yi Tay, Rishi Bommasani, Colin Raffel, Barret Zoph, Sebastian Borgeaud, Dani Yogatama, Maarten Bosma, Denny Zhou, Donald Metzler, et al. Emergent abilities of large language models. *arXiv preprint arXiv:2206.07682*, 2022b.

[^29]: Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Ed Chi, Quoc Le, and Denny Zhou. Chain of thought prompting elicits reasoning in large language models. *arXiv preprint arXiv:2201.11903*, 2022c.

[^30]: Gail Weiss, Yoav Goldberg, and Eran Yahav. Thinking like transformers. In *International Conference on Machine Learning*, pages 11080–11090. PMLR, 2021.

[^31]: Li Yuan, Yunpeng Chen, Tao Wang, Weihao Yu, Yujun Shi, Zi-Hang Jiang, Francis EH Tay, Jiashi Feng, and Shuicheng Yan. Tokens-to-token vit: Training vision transformers from scratch on imagenet. In *Proceedings of the IEEE/CVF International Conference on Computer Vision*, pages 558–567, 2021.

[^32]: Chulhee Yun, Srinadh Bhojanapalli, Ankit Singh Rawat, Sashank Reddi, and Sanjiv Kumar. Are transformers universal approximators of sequence-to-sequence functions? In *International Conference on Learning Representations*, 2019.

[^33]: Hattie Zhou, Azade Nova, Hugo Larochelle, Aaron Courville, Behnam Neyshabur, and Hanie Sedghi. Teaching algorithmic reasoning via in-context learning. *arXiv preprint arXiv:2211.09066*, 2022.
