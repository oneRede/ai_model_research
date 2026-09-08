---
sourceTitle: "Towards a universal language of concepts: A survey"
sourceUrl: "https://arxiv.org/html/2609.04528v1"
sourceAuthor: "Aishni Parab"
sourcePublishedDate: "2026-09-03"
title: "迈向概念的通用语言：综述"
translator: "AI 翻译"
translatedDate: "2026-09-08"
tags: ["概念学习", "程序表示", "认知科学", "符号AI", "贝叶斯推理"]
pipelineRunId: "batch-20260908-141859"
pipelineSource: "translate/batch-20260908-141859/works-ready/arxiv-2609-04528-translation.md"
sourceFigureCount: 2
---

# 迈向概念的通用语言：综述

###### 摘要

人类能够从稀疏数据中学习和泛化新概念，因为他们以丰富的结构化格式表达知识。本文提出，程序是概念通用表示的强候选者。我们综述了使用程序作为概念表示的计算模型，并评估它们对通用表示语言的贡献。

## 作者注

本研究最初完成于2022年，作为加州大学洛杉矶分校计算机科学硕士学位的毕业项目。

**译者注**：本文完成于2022年，综述的工作主要涵盖2000-2021年间的研究。自本文完成以来，神经符号AI和程序合成领域已有显著进展，特别是大语言模型在代码生成和推理能力上的突破，为程序作为概念表示的假说提供了新的实证支持。

## 1 引言

概念是思维的基本构建块。要随意想象一头带粉色斑马条纹的奶牛，人们必须首先访问奶牛、粉色和斑马的概念，然后以有意义的形式组合它们。但人类心智是如何表示这种形式的？思维本质上是无界的；带粉色斑马条纹的奶牛可以变形为带黄色条纹的棕色奶牛，或者长出两条额外的尾巴。那么什么样的表示能够支持这些转换？

这种思维的渐变性在更理性的日常场景中也很普遍，比如规划，人们会模拟一系列动作来实现目标 [^3]。例如，如果一名学生打算今天完成作业，他们可能会计划去图书馆借一本相关参考书。这个计划现在包含了借参考书作为子目标，如果考虑到在取书之前需要先在线预订，这个子目标还可以进一步分解为子子目标。这个计划需要理解作业、任务、截止日期、书籍、图书馆、预订、行程和物品收集等概念。人类的认知资源（如工作记忆和处理速度）有限 [^25]，那么心智如何支持对简单和复杂概念的这种推理？

为了以复杂方式轻松操作概念，人类心智必须以一种易于构思、存储、检索、处理和更新的形式表示概念。以下各节评估了心智表示需要哪些条件才能高效地表示概念，然后论证程序是实现这一目标的可行通用表示。我们定义程序表示的含义，突出其独特属性，并评估概念的通用表示是否足以实现复杂推理。最后，我们综述了使用程序作为概念表示的各种概念学习计算模型，并评估它们对概念通用语言的贡献。

## 2 概念表示所需的属性

为了识别概念的理想心智表示，我们评估人类心智能对概念做什么，并确定这对表示提出了哪些属性要求。

人类婴儿能够从稀疏且有噪声的数据中学习新概念。实验表明，年仅三岁的儿童仅凭一个例子就能学会新词的含义 [^4]。他们还能建立关于概念的高阶泛化 [^36]。例如，儿童将"狗会叫"这一概念归因为所有同类动物都会发出相同声音的泛化规律 [^35]。研究支持9个月大的婴儿仅用很少的例子就能做到这一点 [^9]。

婴儿之所以能做出这样的泛化，是因为他们形成了一个应用于新实例的假设，通常被称为"过假设"（**overhypothesis，指从少量样例中形成的高阶泛化规则**）[^13]。一些作者将这种能力称为"直觉理论"（intuitive theories）或"图式"（schemata），但我们通常可以将其解释为"抽象知识" [^40] [^39] [^45] [^5] [^44] [^9] [^17]。

这种抽象知识在人工智能领域通常称为"归纳偏置"，在统计学领域称为"先验"。它约束了学习者在可能解空间中的搜索范围，并采用丰富的结构化表示形式 [^38] [^1] [^34]。这种结构化形式在特定抽象层次上体现了归纳偏置，可能看起来适合捕获某一特定领域和任务中的人类知识，而不适合其他领域。例如，图结构最直观地表示因果关系，但概率图文法处于更高的抽象层次，可以指定生成这些图结构的规则。要通用地表示概念，我们需要一种结构化归纳偏置，它不仅支持从少量例子快速学习和泛化概念，还能捕获概念本身的性质。

概念具有某种内在结构并反映世界。这种形式包括部分、子部分和关系，这些模块以不同方式组合时可以扩展到通用概念。通用概念本身可以以各种结构组织，如层次、网络或环形，以创造意义。以有目的的方式将简单概念组合成复杂概念的能力支持了思维的无界性质 [^12] [^15]。概念还可以被同化为一个通过名称而非其组成部分引用的单一模块。例如，每当需要应用两个自然数相加的概念时，人们可以直接访问"加法"的表示，它组合了"自然数"、对两个数字实例的"计数"以及对这两个实例的"加号"操作等独立概念。概念的含义也可能随时间更新。例如，"加法"概念最初只涉及自然数，但后来可以更新为支持所有"实数"。此外，概念通过概念内部或概念之间的因果关系赋予意义 [^28]。例如，"加号"是一个常见的算术符号，它之所以有意义，是因为它在应用的数字和产生的结果之间的使用方式：加号导致输入数字相加在一起，产生这些数字的总和。最后，概念可以具有的含义中存在隐含的不确定性。一个概念可以有多种解释。例如，"马"的概念封装了所有马的实例，与它们的品种、大小和颜色无关。因此，通用概念表示应该支持模块化、抽象、时间状态变化，并体现因果和概率特征。

程序是一种结构化表示，为通用表示概念提供了必要的框架。在以下各节中，我们定义程序是什么，并展示它如何满足上述表示需求。

## 3 程序表示采用什么结构形式？

程序是根据形式语言按语法顺序排列的符号序列，在语义上表示计算系统可以执行的指令。例如，以下代码片段表示用Python编程语言编写的加法程序：

```
1 def addition(x, y):
2    return x + y
```

它包含符号"+ (, ),:"和术语"def, addition, return, x, y"。在语义上，"def"表示函数定义，"addition"描述函数的名称和目的，"(, )"符号封装了通常传递给函数的输入参数，":"符号标志着函数体的开始。"return"符号表示以下语句必须是输出，符号"x, +, y"按此顺序定义输出为变量x和y中包含的值的加法。这些语义和语法规则通常由形式语言用正则文法或上下文无关文法指定。

文法从词元、非终结符、起始符号和一组产生式规则的角度为程序的符号序列赋予语法含义。下面是函数定义的Python程序底层文法的一个例子 [^43]。

```
1 function_def_raw:
2    | 'def' NAME '(' [params] ')' ['->' expression ]
3        ':' [func_type_comment] block
4    | ASYNC 'def' NAME '(' [params] ')' ['->' expression ]
5        ':' [func_type_comment] block
```

第1-5行描述了生成函数定义表达式的规则。这条规则通常可以应用于表达Python中的任何函数定义。

"上下文无关文法"（Context-Free Grammar, CFG）是最广泛接受的形式主义，它允许产生式规则的应用不受非终结符周围符号的影响。相比之下，"上下文敏感文法"更通用，在产生式规则的左侧和右侧之间，对终结符和非终结符周围的上下文施加依赖关系。概率上下文无关文法（Probabilistic Context-Free Grammar, PCFG）通过在这些可能的推导上定义分布来扩展CFG。通常，研究人员为PCFG分配先验概率，使得更短更简单的产生式更有可能 [^14]。这种设计选择符合计算机科学中称为奥卡姆剃刀的常见原则，该原则认为应该优先选择解释给定数据的最简单假设。一个密切相关的原则是最小描述长度，它用Kolmogorov复杂度正式定义了这一概念，即解释数据的程序长度。它说应该选择解释数据的最短程序。因此，PCFG的合适先验是那些选择较短表达式的先验。

人们还可以编写Python程序来表达其他结构化表示，例如图，如下所示。这表明程序是其他结构化表示的超集。

```
1 class Graph:
2    def __init__(self, nodes, edges):
3        self.adjacencyList = [[] for _ in range(nodes)]
4        for (from, to) in edges:
5            self.adjacencyList[from].append(to)
```

同样的事情可以用另一种编程语言实现，但文法的含义将保持相当一致。例如，下面是C语言中函数定义的文法，在语义上类似于前面介绍的Python文法，但有细微差别捕获了语法细节 [^29]。

```
1 func: type id '(' parm_types ')'
2           '{' { type var_decl { ',' var_decl } ';' }
3        { stmt } '}'
4     | void id '(' parm_types ')'
5           '{' { type var_decl { ',' var_decl } ';' }
6            { stmt } '}
```

程序表示具有多个额外属性，这些属性对于表示概念和对其进行操作很有用。在下一节中，我们将论证程序作为通用表示概念的理想选择。

## 4 是什么让程序成为通用表示的良好候选者？

在前面的章节中，我们概述了概念表示所需的属性，并提出程序是一个可行的候选者。在本节中，我们说明程序如何满足这些属性。

#### 模块化

程序的模块化之所以可能，是因为程序的模块本身可以被分离或拼接在一起以创造不同的含义。例如，计算"mx + b"的函数可以调用辅助函数"multiplication"和"addition"，或者一组表示独立概念的函数可以组合成一个类，即"class Dog"可以包含成员函数来表示赋予狗其特征的"breed"和"age"概念。这种以特定方式分组、切片和排列概念的方式在概念世界中普遍存在。

#### 抽象

程序中的抽象是隐含的，因为具有特定含义的独立表达式可以被分组为单个模块，例如变量、函数、类、文件或库，以赋予更高层次的含义。程序中抽象的可用性很有价值，因为概念是用其他概念来描述的，这样内部概念不会被重新指定，而是从更高抽象层次的内存中访问。

#### 状态变化

程序中基本变量的状态变化发生在变量的值在程序执行期间被覆写时。程序非常擅长捕获学习概念中的类似依赖关系：一个概念最初可能具有某种含义，但随着新概念的学习可以变得更具体或更广泛。

#### 因果性

因果性嵌入在程序中，因为人们不仅必须要求程序表达式生成正确的结果，还要考虑对该表达式可以进行的所有可能干预的正确因果影响 [^6]。例如，函数定义编码了输入参数如何因果地影响函数的输出。因此，程序有助于建模概念内部或概念之间的因果结构。

#### 不确定性

不确定性在程序世界中是自然的。可以有多个有效的表达式来表示同一个概念。例如，要创建对象列表，可以初始化一个空列表数据结构并定义一个for循环将对象追加到列表中，或者可以使用列表推导式在一行中完成相同操作。另一方面，概率程序允许同一个程序生成一个概念的多个实例。不确定性对于表示和学习概念很有价值，因为一个概念可以生成自身的多个示例，但同时，一个概念可以根据上下文具有不同的解释。

## 5 表示足以实现通用性吗？

尽管程序是概念通用表示的强候选者，但尚不清楚能否将表示与在有限认知资源下高效学习概念的算法分离开来。原则上，如果我们关于概念的知识确实编码为程序，我们可以前向运行程序以生成概念的新实例。那么学习概念就是推理或合成该概念的程序 [^31]。

之前我们确定，人类婴儿访问结构化心智表示以对其搜索空间施加归纳偏置。假设人类心智使用程序表示作为归纳偏置。心智如何在程序上选择合适的先验，或者换句话说，哪些概念在程序表示中被原始定义，哪些概念是学习得到的？这些问题很重要，因为它们影响程序表示的初始设置，即文法中要包含哪些原语。

可计算性理论已经表明，存在一类概念可以使用合取范式（Conjunctive Normal Form, CNF）表达式在多项式时间内学习 [^41]。然而，它没有详细说明如何以人类广泛采用的方式学习此类之外的概念。研究人员还研究了人类如何归纳程序 [^33]。然而，尚不清楚人类是从直觉知识开始还是从白板开始 [^21]。

尽管存在上述算法挑战，包括概念学习中的计算建模工作在内的多项工作已经提出了如何在程序空间内高效搜索的方法 [^10] [^11] [^42]。在下一节中，我们评估程序在该领域中以不同格式表示的方式，并分析它们对概念通用表示的贡献。

## 6 概念学习计算模型中概念被表示为程序的各种方式

认知科学中的大量工作假设程序是人类知识结构化表示的最佳通用形式。人们使用程序表示概念主要有两种方式。第一种方式将概念视为其实例的集合，其中每个实例是由文法定义的程序。例如，蓝色的概念是某个文法中对应于蓝色对象的所有程序的集合。第二种方式将概念视为一组相互依赖的程序的集合。例如，蓝色、绿色和黄色的颜色概念各有对应的程序定义，其中绿色的程序与混合蓝色和黄色创建绿色的概念一致。在本节中，我们通过将程序使用的各种格式按这两类分组来综述它们。然后，我们通过权衡每种方法的优缺点来评估它们对概念通用表示的贡献。

### 6.1 概念作为其所有程序实例的集合

一类表示将概念视为其所有实例的集合。这个集合由规则定义，集合的每个实例是由这些规则生成的程序表达式。规则根据特征或关系区分对象类别 [^18]。例如，人们通过根据某些属性（如耳朵、眼睛、尾巴和嘴巴）区分一组马的实例与一组非马的实例来理解马的概念。文法的产生式规则为搜索无限假设空间提供了有用的归纳偏置，因为它根据这些实例的某些属性在该空间内创建了清晰的判别边界。本节综述的工作都将概念表示为文法，但在规则的语义和语法设计选择上有所不同。这影响了概念学习者的假设空间，因为只有语义一致的概念才会出现在假设空间中，只有语法有效的概念实例才能被生成。

在最简单的情况下，规则被定义为将对象映射到真值的布尔函数，如果对象属于某个概念，则该对象为真。遵循这一观点，[^14] 将概念表示为由称为"逻辑规则的概念语言"的概率文法生成的逻辑规则的结构化假设空间。他们的表示假设每个概念对应一个规则，并将概念空间限制为逻辑连接词如 $\wedge$, $\vee$, $\Rightarrow$，量词如 $\forall x$，以及函数和比较特征谓词 $f_{i}(x)$, $=$, $<$ 和 $>$，作用于对象 $x$ 上。贝叶斯学习是概念学习中常用的算法，用于从小样本集泛化和学习 [^37]。基于此，他们提出了一个Rational Rules模型，该模型对表示进行贝叶斯推理以预测解释概念的规则。

在Bongard问题（**一类关于几何形状的视觉推理任务**）[^2] 的情况下，概念也被视为其所有实例的集合。典型的Bongard问题以六个实例的形式并排呈现两个概念。有一个简单的规则可以区分左侧类和右侧类的实例。[^8] 将Bongard问题表示为概率上下文无关文法，以便一个规则可以对应一个概念，并且概念的实例可以由这个规则概率采样。这项工作也采用贝叶斯推理来学习视觉几何概念。

到目前为止，我们将概念视为由其实例明确分离的集合。然而，有些概念如自然数无法以这种方式孤立学习，因为实例集是无限的 [^30]。此外，一些概念是通过其他概念学习的，例如"左"是通过其他方向如"上"、"下"和"右"来理解的。[^30] 通过将概念表示为数字知识领域中可能关系的网络来解决这个问题。这些网络表示为概率范围连接文法（Probabilistic Range Concatenation Grammar, PRCG），这是一种上下文敏感文法，具有前缀-基础-后缀系统，专门满足关系要求（见图1）。他们的文法通过定义原语谓词：number, succ, pred，以及关系：more, less 来限制假设空间。他们的概念学习模型执行层次贝叶斯推理，以学习潜在谓词网络结构参数的分布，该结构按观察、潜在和词汇谓词的层次顺序定义。

![Refer to caption](imgs/img-001-prcg_example_rule_2015_representing.png)

图1：[^30] 为数字短语 two-hundred-forty-two 提出的范围连接文法示例。该文法是上下文敏感的，支持数字知识概念的组合性和关系性。

[^18] 提出了一种针对更广泛概念领域的基于谓词逻辑文法的通用组合表示语言。该语言包含诸如"for all"和"there exists"之类的原语，以做出诸如"所有正方形都有斜线"之类的陈述。概念宇宙在领域、概念类型、项目、对象、特征和关系方面进行结构化。每个领域对应一组概念类型。每个概念类型是根据对象、特征和关系的系统规则分组的一组项目。在这项工作中，概念也充当基于某些高级特征对一组项目的判别函数。这里的特征可以是加性的，描述特征是存在还是缺失，或者是替代性的，描述大小是大还是小。他们的模型被定义为一个搜索问题，学习者必须在可能描述的空间上搜索概念的最小描述（或最短规则）。

另一种观点将规则呈现为概念的生成式模型，称为概率程序 [^20] [^27] [^16]。之前概念宇宙在对象、特征和关系方面进行结构化 [^18]。这里，概念宇宙在部分、子部分和空间关系方面进行组合结构化。每个层次都是一个由概率程序表示的生成式模型，这样我们可以采样新类型的概念，特定类型的概念本身可以生成自身的新示例（token）。[^20] 专注于称为Omniglot的视觉概念任务集，包含来自50个书写系统的1623个手写字符（图像和笔画）。他们提出了一种贝叶斯程序学习方法，用于Omniglot概念的单样本学习，并表明该模型达到了人类水平的准确性，优于常见的深度学习模型 [^19] [^23] [^32]。

在前面的章节中，我们认识到抽象是表示概念的关键要求。通常，这种抽象是通过变量绑定实现的，变量绑定允许人类概念学习者为一条信息分配一个名称，以便于从内存中存储和检索。使用变量名称使概念变得抽象，因为我们可以用它们的抽象名称而不是构成概念的具体细节来引用概念。规则可以用这些变量名称来定义，以展示抽象概念之间的关系，而不是概念本身的特征。[^27] 将生成抽象概念如ABA、xBB、ABC、Ring的规则表示为带有变量绑定的lambda演算表达式的概率上下文无关文法（PCFG）。每个概念是由三个独立部分a, b, c, d, e组成的对象，以及一个通过随机采样无放回地排列部分的生成规则（见图2）。人类学习者通过推断正确的规则来展示对概念起源的因果知识，并使用它将新对象分类到适当的概念中。他们提出了一个"思维的层次语言"（Hierarchical Language of Thought）模型，该模型使用马尔可夫链蒙特卡洛推理过程计算假设的后验分布。

![Refer to caption](imgs/img-002-rule_example_overlan2017learning.png)

图2：[^27] 生成的视觉概念示例。概念表示为规则ABA、xBB、ABC、Ring，它们按顺序采样对象a, b, c, d, e。

在一项工作中，[^26] 在视觉问答任务的背景下呈现概念。在这种情况下，概念包含对象、特征和关系，仍然被视为其所有实例的集合，但被表示为来自感知模块的深度潜在表示。然而，问题和答案被表示为领域特定语言（Domain-Specific Language, DSL），该语言为其视觉领域定制了文法。DSL包含诸如"Scene, Filter, Relate, Union, Intersection, Exist, Count"之类的原语作为功能规则。另一项工作将概念表示为桌面世界中的"认知程序"，其中对象在桌面上空间排列，概念捕获这些对象之间的关系 [^22]。这里，概念与视觉、注意力和控制系统紧密耦合，用于视觉概念领域。程序表示也是领域特定语言，捕获一系列命令式指令，如"scene\_parse(), top\_down\_attend(), grab\_object(), move\_hand\_to\_fixation(), change\_color()"。作者在此表示上呈现了一个程序归纳模型，并表明具备该系统的机器人可以从示意图中理解概念并将其应用于任务，就像人类一样。然而，与使用小数据集的之前贝叶斯模型不同，该模型在546个概念及其相应程序的输入输出示例上进行了训练。甚至 [^26] 提出了一个成功的模型，但在其训练数据集中包含了5000张图像。尽管如此，这些工作很有趣，因为它们通过仔细选择原语、语法和语义来呈现限制学习者假设空间的另一种方式，即通过DSL。因此，在假设空间中的学习变得更加高效，但语言变得不那么通用和更刚性。相比之下，人类能够在广泛的领域中灵活学习概念，并仅用很少的例子就能普遍应用它们。

所有这些工作都将概念表示为可以生成一组实例的规则，但根据它们试图捕获的概念类别在语义上有所不同。这些语义差异是合理的，因为它们解决了探索无限搜索空间的算法问题；专注于特定类别的概念使我们能够提出更易处理的概念学习模型。最终，概念的通用表示应该能够处理所有可能的概念类别。在下一节中，我们综述将概念视为一组相互作用程序的另一种表示。

### 6.2 概念作为一组相互依赖的程序

第二类表示将概念视为一组相互依赖的程序 [^28] [^24] [^7]。该表示用组合逻辑（**Combinatory Logic，lambda演算的无变量子集**）定义，它包含原始组合子函数S, K, I。不需要领域或类别特定的原语；原则上，所有概念都可以从一组初始组合子构建出来。概念通过在上下文中的使用方式获得其含义。例如，概念blue可以表示颜色"蓝色"，或者如果在指代人类情感的上下文中使用，可以表示"忧郁"。概念可以很容易地用其他概念表达，因为子表达式本身是良构的，可以被共享或重用。例如，紫色的概念可以用蓝色和红色的概念来定义。如果缺乏某类概念的领域知识，组合逻辑会特别有用，因为它可以通过重用和组合学习到的概念来建立知识。这些特性使组合逻辑成为通用通用表示的有竞争力的候选者，因为它对搜索空间假设的归纳偏置最少。S和K是组合逻辑中的两个常见组合子。S组合子被定义为一个接受三个函数 $x$, $y$ 和 $z$ 作为输入的函数，将 $z$ 分别传递给 $x$ 和 $y$，并组合结果：$(\textbf{S}\ x\ y\ z)\rightarrow((x\ z)(y\ z))$。组合子K被定义为一个接受两个输入 $x$ 和 $y$ 并忽略 $y$ 的函数：$(\textbf{K}\ x\ y)\rightarrow(x)$。[^28] 通过展示如何仅通过组合S和K两个组合子就能表示广泛的概念，为组合逻辑作为通用心智表示提供了论据。例如，如果K表示概念false，(K K)表示概念true，那么((S S)(K (K K)))是概念or的一个可能表示。将or的组合子应用于true和false，(((S S) (K (K K))) (K K) K)正确地产生(K K)，它表示true。

尽管S和K足以普遍描述任何函数，但搜索空间可能变得相当大且难以被人类读者解释。[^24] 通过添加称为路由器的原始组合子B, C, S来修改S和K，它们分别将计算路由到右子树、左子树或左右子树。组合子表达式由概率上下文无关文法表示。这项工作的作者强调，共享公共子程序的程序有时需要重构，因为它们并不总是明确反映语义相似性。他们通过基于Metropolis-Hastings算法定义转换，允许某些组合子被其他组合子重构。他们的表示在算术和文本编辑领域进行了测试。算术领域包含算术操作+和-以及比较操作>和<的原始组合子。文本编辑领域包含字符串追加、光标位置删除、复制、剪切、移动和查找的原始组合子。后续工作 [^7] 采用了相同的表示，但包含了额外的原始组合子以满足两个领域的特定需求：布尔函数学习（需要逻辑原语NAND）和符号回归（需要算术原语1, 0, \*, +）。他们通过在二叉树上定义分布并应用多态类型系统，以随机文法的形式表示组合子。

[^28] 工作的一个局限是S和K表示为每个领域重新计算，无法重用。[^24] 通过展示其表示可以应用于多任务学习来弥补这一点。然而，该工作中考虑的多个任务共享一组公共原语，但有可能某些概念有其自己的私有原语。最近的工作展示了如何跨使用不同原语集的领域学习概念 [^10] [^11]。

原则上，任何概念都可以使用组合逻辑表达式构建。然而，在实践中，由于搜索空间如此之大，研究人员最终通过在特定领域中测试表示来限制搜索空间。因此，尚不清楚组合逻辑表示能否与其算法使用分离开来。

### 6.3 总体差距是什么？

将概念表示为实例集合很有用，因为概念可以被视为生成式模型。在正向方向，可以采样概念的实例；在反向方向，可以推断定义概念的规则。然而，这种表示需要定义一组原语术语。相比之下，将概念表示为一组相互依赖的程序不需要原语，因为它可以从一组基本组合子或其他概念构建。尽管如此，这种表示是确定性的，未能捕获概念实例的概念。

通用概念表示理想情况下应该结合两种视角的优势。未来工作的一个有趣方向可以探索如何使用组合逻辑作为概率程序来表示概念，以便在多个领域中学习概念。由于尚不清楚表示能否与其算法使用分离，另一个研究方向可以测试表示在算法效率中的价值和程度。
## 7 结论

程序无疑是概念通用表示的有力候选者。尽管存在上述表示和算法层面的挑战，但大量研究工作已经证明了程序的表示能力。总体而言，程序被用于以两种不同方式表达概念：（1）作为概念所有实例集合中的一个实例，以及（2）作为概念的交互实体。最终，这两种表示可以结合起来，发挥各自的优势。

## 致谢与资助声明

感谢 Todd Millstein 在整个研究过程中给予的悉心指导和建议。同时感谢 Peter Battaglia 在我攻读硕士学位期间的指导，以及帮助塑造这项工作的建议。

[^1]: P. W. Battaglia, J. B. Hamrick, V. Bapst, A. Sanchez-Gonzalez, V. Zambaldi, M. Malinowski, A. Tacchetti, D. Raposo, A. Santoro, R. Faulkner, et al. Relational inductive biases, deep learning, and graph networks. arXiv preprint arXiv:1806.01261. Cited by: §2.

[^2]: M.M. Bongard Pattern recognition. Hayden Book Co., Spartan Books, Rochelle Park. Cited by: §6.1.

[^3]: M. Bratman Intention, plans, and practical reason. Harvard University Press, Cambridge, MA. Cited by: §1.

[^4]: S. Carey and E. Bartlett Acquiring a single new word. Papers and Reports on Child Language Development 15, pp. 17–29. Cited by: §2.

[^5]: S. Carey The origin of concepts. Journal of Cognition and Development 1 (1), pp. 37–41. Cited by: §2.

[^6]: N. Chater and M. Oaksford Programs as causal models: speculations on mental programs and mental representation. Cognitive Science 37 (6), pp. 1171–1191. Cited by: §4.

[^7]: E. Dechter, J. Malmaud, R. P. Adams, and J. B. Tenenbaum Bootstrap learning via modular concept discovery. In Proceedings of the International Joint Conference on Artificial Intelligence, Cited by: §6.2, §6.2.

[^8]: S. Depeweg, C. A. Rothkopf, and F. Jäkel Solving bongard problems with a visual language and pragmatic reasoning. arXiv preprint arXiv:1804.04452. Cited by: §6.1.

[^9]: K. M. Dewar and F. Xu Induction, overhypothesis, and the origin of abstract knowledge: evidence from 9-month-old infants. Psychological science 21 (12), pp. 1871–1877. Cited by: §2, §2.

[^10]: K. Ellis, L. Morales, M. Sablé-Meyer, A. Solar-Lezama, and J. B. Tenenbaum Library learning for neurally-guided bayesian program induction. In Proceedings of the 32nd International Conference on Neural Information Processing Systems, pp. 7816–7826. Cited by: §5, §6.2.

[^11]: K. Ellis, C. Wong, M. Nye, M. Sable-Meyer, L. Cary, L. Morales, L. Hewitt, A. Solar-Lezama, and J. B. Tenenbaum Dreamcoder: growing generalizable, interpretable knowledge with wake-sleep bayesian program learning. arXiv preprint arXiv:2006.08381. Cited by: §5, §6.2.

[^12]: J. A. Fodor The language of thought. Vol. 5, Harvard university press. Cited by: §2.

[^13]: N. Goodman Fact, fiction, and forecast. Harvard University Press. Cited by: §2.

[^14]: N. D. Goodman, J. B. Tenenbaum, J. Feldman, and T. L. Griffiths A rational analysis of rule-based concept learning. Cognitive science 32 (1), pp. 108–154. Cited by: §3, §6.1.

[^15]: N. D. Goodman, J. B. Tenenbaum, and T. Gerstenberg Concepts in a probabilistic language of thought. Technical report Center for Brains, Minds and Machines (CBMM). Cited by: §2.

[^16]: I. Hwang, A. Stuhlmüller, and N. D. Goodman Inducing probabilistic programs by bayesian program merging. arXiv preprint arXiv:1110.5667. Cited by: §6.1.

[^17]: C. Kemp and J. B. Tenenbaum The discovery of structural form. Proceedings of the National Academy of Sciences 105 (31), pp. 10687–10692. Cited by: §2.

[^18]: C. Kemp Exploring the conceptual universe.. Psychological review 119 (4), pp. 685. Cited by: §6.1, §6.1, §6.1.

[^19]: A. Krizhevsky, I. Sutskever, and G. Hinton Adv. neural. inf. process. syst. 25. Curran Associates, Inc.. Cited by: §6.1.

[^20]: B. M. Lake, R. Salakhutdinov, and J. B. Tenenbaum Human-level concept learning through probabilistic program induction. Science 350 (6266), pp. 1332–1338. Cited by: §6.1.

[^21]: B. M. Lake, T. D. Ullman, J. B. Tenenbaum, and S. J. Gershman Building machines that learn and think like people. Behavioral and brain sciences 40. Cited by: §5.

[^22]: M. Lázaro-Gredilla, D. Lin, J. S. Guntupalli, and D. George Beyond imitation: zero-shot task transfer on robots by learning concepts as cognitive programs. Science Robotics 4 (26), pp. eaav3150. Cited by: §6.1.

[^23]: Y. LeCun, B. Boser, J. S. Denker, D. Henderson, R. E. Howard, W. Hubbard, and L. D. Jackel Backpropagation applied to handwritten zip code recognition. Neural computation 1 (4), pp. 541–551. Cited by: §6.1.

[^24]: P. Liang, M. I. Jordan, and D. Klein Learning programs: a hierarchical bayesian approach. In Proceedings of the 27th International Conference on International Conference on Machine Learning, pp. 639–646. Cited by: §6.2, §6.2, §6.2.

[^25]: F. Lieder and T. L. Griffiths Resource-rational analysis: understanding human cognition as the optimal use of limited computational resources. Behavioral and Brain Sciences 43. Cited by: §1.

[^26]: J. Mao, C. Gan, P. Kohli, J. B. Tenenbaum, and J. Wu The neuro-symbolic concept learner: interpreting scenes, words, and sentences from natural supervision. In International Conference on Learning Representations, Cited by: §6.1.

[^27]: M. C. Overlan, R. A. Jacobs, and S. T. Piantadosi Learning abstract visual concepts via probabilistic program induction in a language of thought. Cognition 168, pp. 320–334. Cited by: Figure 2, §6.1, §6.1.

[^28]: S. T. Piantadosi The computational origin of representation. Minds and machines 31 (1), pp. 1–58. Cited by: §2, §6.2, §6.2.

[^29]: D. M. Ritchie, B. W. Kernighan, and M. E. Lesk The c programming language. Prentice Hall Englewood Cliffs. Cited by: §3.

[^30]: J. Rule, E. Dechter, and J. B. Tenenbaum Representing and learning a large system of number concepts with latent predicate networks.. In CogSci, pp. 2051–2056. Cited by: Figure 1, §6.1.

[^31]: J. S. Rule, J. B. Tenenbaum, and S. T. Piantadosi The child as hacker. Trends in cognitive sciences 24 (11), pp. 900–915. Cited by: §5.

[^32]: R. Salakhutdinov, J. B. Tenenbaum, and A. Torralba Learning with hierarchical-deep models. IEEE transactions on pattern analysis and machine intelligence 35 (8), pp. 1958–1971. Cited by: §6.1.

[^33]: S. Sanborn, D. D. Bourgin, M. Chang, and T. L. Griffiths Representational efficiency outweighs action efficiency in human program induction. arXiv preprint arXiv:1807.07134. Cited by: §5.

[^34]: L. Schulz Finding new facts; thinking new thoughts. Advances in child development and behavior 43, pp. 269–294. Cited by: §2.

[^35]: E. F. Shipley Categories, hierarchies, and induction. The psychology of learning and motivation 30, pp. 265–301. Cited by: §2.

[^36]: Z. L. Sim and F. Xu Learning higher-order generalizations through free play: evidence from 2-and 3-year-old children.. Developmental psychology 53 (4), pp. 642. Cited by: §2.

[^37]: J. B. Tenenbaum and T. L. Griffiths Generalization, similarity, and bayesian inference. Behavioral and brain sciences 24 (4), pp. 629–640. Cited by: §6.1.

[^38]: J. B. Tenenbaum, C. Kemp, T. L. Griffiths, and N. D. Goodman How to grow a mind: statistics, structure, and abstraction. science 331 (6022), pp. 1279–1285. Cited by: §2.

[^39]: J. B. Tenenbaum, T. L. Griffiths, and S. Niyogi Intuitive theories as grammars for causal inference. In Causal Learning: Psychology, Philosophy, and Computation, A. Gopnik and L. Schulz (Eds.), pp. 301–322. External Links: [Document](https://dx.doi.org/10.1093/acprof%3Aoso/9780195176803.003.0020) Cited by: §2.

[^40]: T. D. Ullman, N. D. Goodman, and J. B. Tenenbaum Theory learning as stochastic search in the language of thought. Cognitive Development 27 (4), pp. 455–480. Cited by: §2.

[^41]: L. G. Valiant A theory of the learnable. Communications of the ACM 27 (11), pp. 1134–1142. Cited by: §5.

[^42]: L. Valkov, D. Chaudhari, A. Srivastava, C. Sutton, and S. Chaudhuri Houdini: lifelong learning as program synthesis. Advances in Neural Information Processing Systems 31. Cited by: §5.

[^43]: G. van Rossum Python tutorial. Technical report Technical Report CS-R9526, Centrum voor Wiskunde en Informatica (CWI), Amsterdam. Note: [https://docs.python.org/3/reference/grammar.html](https://docs.python.org/3/reference/grammar.html) Cited by: §3.

[^44]: H. M. Wellman and S. A. Gelman Cognitive development: foundational theories of core domains. Annual review of psychology 43 (1), pp. 337–375. Cited by: §2.

[^45]: K. Xu, A. Srivastava, D. Gutfreund, F. Sosa, T. Ullman, J. Tenenbaum, and C. Sutton A bayesian-symbolic approach to reasoning and learning in intuitive physics. Advances in Neural Information Processing Systems 34. Cited by: §2.
