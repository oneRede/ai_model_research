---
title: "GraphMend：修复 PyTorch 2 中图断裂的代码转换技术"
sourceTitle: "GraphMend: Code Transformations for Fixing Graph Breaks in PyTorch 2"
sourceUrl: "https://arxiv.org/html/2509.16248v5"
requestedUrl: "https://arxiv.org/html/2509.16248v5"
adapter: "generic"
capturedAt: "2026-09-08T01:37:03.172Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
sourceLanguage: "en"
translatedAt: "2026-09-08"
arxivId: "2509.16248"
conference: "CGO 2027"
authors: "Savini Kashmira, Jayanaka L. Dantanarayana, Thamirawaran Sathiyalogeswaran, Krisztian Flautner, Lingjia Tang, Jason Mars"
institution: "University of Michigan, Jaseci Labs"
tags:
  - 编译器技术
  - PyTorch
  - 图优化
  - 性能优化
  - 深度学习系统
pipelineRunId: "batch-20260908-093614"
pipelineSource: "translate/batch-20260908-093614/works-ready/arxiv-2509-16248-translation.md"
translationMode: "refined"
translationQuality: "A-"
wordCount: 10888
---

# GraphMend：修复 PyTorch 2 中图断裂的代码转换技术

**会议**：International Symposium on Code Generation and Optimization; Salt Lake City, Utah

**作者**：Savini Kashmira (University of Michigan, USA, savinik@umich.edu), Jayanaka L. Dantanarayana (University of Michigan, USA, jayanaka@umich.edu), Thamirawaran Sathiyalogeswaran (Jaseci Labs, USA, thami@jaseci.org), Krisztian Flautner (University of Michigan, USA, manowar@umich.edu), Lingjia Tang (University of Michigan, USA, lingjia@umich.edu), Jason Mars (University of Michigan, USA, profmars@umich.edu)

**年份**：2026

###### 摘要

本文提出 GraphMend，一种自动修复 PyTorch 2 程序中 FX 图断裂的编译器技术。尽管 PyTorch 2 引入了 TorchDynamo 和 TorchInductor 来实现即时图编译，但某些代码模式仍会导致图断裂，迫使执行回退到 Python eager 模式，引入高昂的 CPU-GPU 同步开销并减少优化机会。我们对 195 个 Hugging Face 模型的调查显示，13.8% 的模型存在图断裂。GraphMend 通过源代码级别的程序分析和转换自动消除可修复的断裂。它分析 AST 级别的程序结构以识别图断裂模式，并仅在能够静态确立语义保持条件时应用转换。这些转换使 PyTorch 能够捕获更大、不间断的 FX 图，无需开发者手动重构。我们在调查中发现的所有 27 个存在图断裂的模型上评估了 GraphMend。GraphMend 消除了 147 个图断裂中的 107 个（73%），完全修复了 21 个模型中的所有断裂。在 NVIDIA GPU 上的实验中，GraphMend 实现了高达 26 倍的冷启动前向传递加速（平均 5 倍）和高达 1.39 倍的稳态前向传递加速。这些结果表明，语义感知的源代码级分析和转换是 PyTorch 动态 JIT 编译管线的有效补充，显著改善了可用性和性能。

###### 关键词

编译器，PyTorch 2，FX 图，图断裂

**录用信息**：已被 International Symposium on Code Generation and Optimization (CGO 2027) 录用，Salt Lake City, Utah。

## 1. 引言

PyTorch 已成为学术界和工业界最广泛采用的深度学习框架之一，主要因其易用性和灵活性 [^33]。然而，其通用设计带来了效率开销，使得 PyTorch 工作负载相比手工编写的 GPU 实现缺乏优化。为了弥补这一差距，PyTorch 2 [^4] 引入了 Python 即时编译（JIT）管线，将模型操作转换为优化的 GPU 代码，实现接近手工实现的性能。

该管线中的核心中间表示（IR）之一是 FX 图 [^48]。TorchDynamo 拦截并符号化执行 Python 字节码以创建 FX 图。然后 FX 图被传递给后端编译器，默认是 TorchInductor [^4]，它在将计算降低到高效的 GPU 执行内核之前应用一系列图级和内核级优化。在追踪 FX 图时，TorchDynamo 经常难以处理不支持的 Python 操作，它通过回退到 eager 模式来处理这些操作。这些不支持的操作包括数据依赖的控制流（如依赖运行时值的条件判断）、某些 Python 副作用（如 I/O 操作）以及执行数据依赖断言的运行时验证保护。在这种情况下，它会插入图断裂，导致产生多个不连续的 FX 图，而不是单个统一的图 [^61] [^4]。

图断裂已被识别为实现 PyTorch 2 完整性能潜力的关键挑战 [^36] [^37] [^47] [^16]。尽管生成的不连续 FX 图仍会被后端优化，但它们之间的区域在 PyTorch eager 模式下执行 [^33]。这会反复将控制权返回给 Python 解释器，引入 Python 分发的开销并破坏连续编译执行流。在许多情况下，这些转换还会强制 CPU-GPU 同步，特别是当断裂由数据依赖的控制流或其他需要 CPU 端评估的运行时检查引起时。此外，每个 FX 图都是独立编译的，阻止了跨图融合和全局优化 [^1] [^4]。在冷启动期间，每个不连续的 FX 图也必须单独追踪和优化，编译开销与断裂数量成正比地增加。当采用 CUDA 图时（这在推理服务中很常见），每个子图还必须被记录为单独的 CUDA 图。这些成本也限制了现代服务框架（如 vLLM 和 SGLang）的收益，其中图断裂降低了基于 torch.compile 的图捕获和 CUDA 图重放对推理加速的有效性 [^54] [^55] [^52]。

为了进一步理解图断裂的原因和补救措施，我们检查了来自 Hugging Face [^18] 的 195 个模型，包括排名前 100 的热门模型、下载量前 30 的模型，以及 65 个随机抽样的跨越不同架构和任务类别的模型。我们发现 27 个模型（13.8%）存在图断裂，总共包含 147 个单独的断裂实例。这些模型包括平台上一些最广泛使用的模型：Google 的 T5-small（月下载量超过 280 万次）、OpenAI 的 Whisper-small（超过 200 万次）、Facebook 的 Bart-large-cnn（272 万次）以及 Microsoft 的 Phi-4-mini-instruct（超过 58.4 万次，截至 2026 年 3 月）。这表明图断裂不仅仅是开发者缺乏经验或编码实践不佳的结果，而是一个结构性挑战，即使在领先 AI 组织维护的生产模型中也很常见。

我们对受影响模型中图断裂的常见原因进行了分类，发现许多断裂源于高级源代码模式，例如数据依赖的控制流和不支持的 Python 构造（如日志调用和验证保护）。这种结构一旦代码降低到字节码后往往会丢失。由于 PyTorch 当前的编译管线从字节码级别开始，逐条指令追踪，它缺乏解决这些断裂所需的语义上下文。由于这些源代码级模式占我们研究中发现的图断裂的 73%，我们的关键洞察是：图断裂应该在源代码级别解决，在字节码降低之前，相关的程序结构仍然可用，这使得通过将 Python 代码转换为使用 PyTorch 支持的操作形式来消除图断裂成为可能，允许编译器将更多程序捕获为单个连续的 FX 图。

尽管 PyTorch 文档记录了源代码级修复方法（如 torch.where 和 torch.cond），但应用它们需要开发者执行分析以建立语义等价性并选择安全的转换。如 Figure 3 所示，修复 Phi-4-mini-instruct 中的单个断裂可能需要提升分支、协调不同的函数调用以及重构副作用，这反过来需要推理控制流、数据依赖、副作用、异常和状态变化。这是编译器级别的推理，不应该是模型开发者的负担。

为了自动化分析和源代码级修复，我们引入 GraphMend，一种通过高级程序分析和转换消除图断裂的编译器技术。GraphMend 通过 AST 级别的转换阶段扩展了标准的 PyTorch 2 编译管线，该阶段在字节码生成之前重构 Python 代码，通过消除图断裂来改善可追踪性。每个转换都由对 AST、控制流图和符号表的保守合法性分析所保护，并且仅在能够静态确立其语义保持条件时才应用；否则，代码保持不变。在此分析的约束下，GraphMend 应用三种转换：（1）**谓词化数据依赖控制流**，将数据依赖的分支重写为 torch.where 表达式，使两条路径都保持在 FX 图内；（2）**图结尾延迟副作用**，缓冲 print 和 logger 调用并在图执行后刷新它们；（3）**谓词化陷阱降低**，将 `if not condition: raise` 模式替换为 torch._assert_async，这是一种图原生断言，在不破坏追踪的情况下保留运行时安全检查。

我们在 Jaseci 框架 [^27] [^28] [^20] 中实现了 GraphMend，这是一个接受标准 Python 程序的前端编译器。由于 Jaseci 将 Python 源代码编译为原生 Python 字节码并在标准 Python 解释器上执行，所有 PyTorch 模型都可以直接运行，无需任何代码更改。Jaseci 构建抽象语法树（AST）、控制流图（CFG）和符号表，将它们合并为统一中间表示（UniiR）[^11]，这使得在源代码级别进行丰富的程序分析和转换成为可能。我们利用这一能力，用我们自己的遍历扩展了 Jaseci 编译器，这些遍历在字节码生成之前检测和重构容易产生图断裂的代码模式。

从我们对 195 个 Hugging Face [^18] 模型的调查中，我们在所有 27 个存在图断裂的模型上评估了 GraphMend。GraphMend 消除了 21 个模型中的所有可修复断裂，部分修复了另外 3 个模型，仅有 3 个模型未修复，这些模型的断裂源于根本上不可追踪的操作（如动态形状操作符）。在所有 27 个模型中，GraphMend 移除了 147 个图断裂中的 107 个（73%）。在 NVIDIA RTX 3090、A40 和 H100 GPU 上，它实现了高达 26 倍的冷启动前向传递加速（平均 5 倍）和高达 1.39 倍的稳态前向传递加速。

我们的贡献包括：（1）对 195 个 Hugging Face 模型的图断裂流行度进行大规模实证研究，量化了生产模型中问题的范围。（2）源代码级分析，识别可修复的图断裂模式，并使用 AST、CFG 和符号表建立保守的合法性条件以实现语义保持的转换。（3）GraphMend 编译器技术，应用三种自动化的 AST 级转换，在字节码生成之前消除图断裂。（4）在 NVIDIA GPU 上对 27 个模型进行全面评估，详细进行基于分析器的冷启动编译开销、CPU-GPU 同步行为以及通过消除图断裂暴露的内核融合机会分析。

## 2. 动机

![Refer to caption](https://arxiv.org/html/2509.16248v5/trace_breaks.png)

(a)

```python
def f(x, y):
    x_1 = x*2
    y_1 = y*2
    if x.sum() > 0: # <-- 这里发生图断裂
        z = x_1 + y_1
    else:
        z = x_1 * y_1
    return torch.relu(z)
```

(a) 原始版本：数据依赖的分支导致图断裂

```python
def f(x, y):
    x_1 = x*2
    y_1 = y*2
    cond = x.sum() > 0
    z_add = x_1 + y_1
    z_mul = x_1 * y_1
    z = torch.where(cond, z_add, z_mul)
    return torch.relu(z)
```

(b) 转换后版本：torch.where 保持单个 FX 图

**Figure 2.** 具有数据依赖控制流的 PyTorch 前向传递（a），以及重写版本（b），其中 torch.where 消除了图断裂。

##### FX 图断裂

当 TorchDynamo 尝试符号化执行 Figure 2(a) 中的函数以捕获 FX 图时，它无法捕获条件分支，因为结果依赖于张量表达式 x.sum() 的运行时值。因此，它插入了图断裂 [^4] [^38]。

(a) Microsoft 构建的 Phi-4-mini-instruct 模型中存在的图断裂

(b) 修复图断裂后的 Phi-4-mini-instruct 模型版本，不影响程序正确性

**Figure 3.** (a) 真实模型中存在的图断裂，以及 (b) 如何修复它以产生单个连续的 FX 图。

##### 图断裂的影响

当图断裂发生时，函数被划分为多个 FX 图，每个图分别编译为 GPU 内核 [^4] [^13]。在执行期间，控制权在编译区域之间返回给 Python 解释器，以在 eager 模式下执行不支持的代码，引入 CPU-GPU 同步开销并降低 GPU 利用率 [^4] [^38]。

Figure 1(a) 展示了 Figure 2 中函数的这种影响。追踪显示了两个独立的 torch.compile 区域，被设备到主机（D2H）内存传输分隔，GPU 在下一次 CUDA 图启动之前保持空闲。这种碎片化增加了 CPU 调度开销并阻止了内核融合等优化。当移除断裂并捕获为单个 FX 图时，Figure 1(b) 中的执行追踪显示了一个连续的 CUDA 区域，具有完整的 GPU 利用率且没有中间的 D2H 传输。

##### 为什么识别和修复图断裂很困难

为了说明手动修复图断裂的困难，我们检查了 Phi-4-mini-instruct [^31]，这是 Microsoft 的一个广泛使用的模型。我们使用 PyTorch 2 对其进行了分析，发现了 5 个由数据依赖控制流引起的图断裂。Figure 3 展示了这样一个案例。

识别哪些代码导致断裂并不简单。Figure 3(a) 中的函数包含第 4、8 和 9 行的 3 个 if-else 块。第 4 行的 if 检查 hasattr(self.config,...)，这是一个静态属性检查，Dynamo 可以处理而不产生断裂。第 9 行的 if 也是 hasattr 检查，所以那里也没有断裂。只有第 8 行导致图断裂，因为它将 seq_len 与阈值进行比较。但要理解原因，开发者必须追溯到第 3 行，其中 seq_len 从 torch.max(position_ids) 赋值而来，这是一个依赖张量的操作。这正是使第 8 行的谓词成为数据依赖且 Dynamo 无法追踪的原因。

修复断裂同样困难。简单的 torch.where 替换在这里不起作用，因为 true 和 false 分支调用完全不同的函数：true 分支调用 rope_init_fn（第 10 行），而 false 分支调用 .to(device)（第 15 行）。如 Figure 3(b) 所示，修复需要将条件提取到谓词变量中（第 8 行），将两个分支计算提升到条件之外（第 9-12 行），使用 torch.where 在它们的结果之间选择（第 14 行），并将 register_buffer 副作用移动到使用谓词结果执行一次（第 16 行）。这些步骤中的每一步都需要推理数据依赖、控制流和副作用。

应用此修复后，所有 5 个图断裂都被消除了，分析显示高达 4.3 倍的冷启动前向传递加速和 1.14 倍的稳态前向传递加速（在 § 5 中进一步讨论）。这个例子表明，虽然修复是有效的，但它们需要编译器级别的推理，期望模型开发者完成这些推理是不切实际的，特别是当相同的模式出现在许多模型中时。

## 3. 理解和消除常见的图断裂

```python
def fn(x):
    x = torch.relu(x)
    print("tensor:", x) # <-- 这里发生图断裂
    return torch.sin(x)
```

(a) 原始版本：print 导致图断裂

```python
def fn(x):
    x = torch.relu(x)
    to_print = "tensor:", x # <-- 赋值变量以供打印
    y = torch.sin(x)
    print(to_print) # <-- 在追踪结束时打印
    return y
```

(b) 转换后版本：print 延迟到追踪区域之后

**Figure 4.** 导致图断裂的副作用 print 调用（a），以及转换后的版本（b），其中值在追踪期间被缓冲，并在图执行后刷新。

```python
def fn(attention_mask, expected):
    if not torch.equal(attention_mask, expected):
        raise ValueError( # <-- 这里发生图断裂
            "unsupported attention mask")
    return process(attention_mask)
```

(a) 原始版本：torch.equal 保护导致图断裂

```python
def fn(attention_mask, expected):
    _meta_ok = (attention_mask.shape == expected.shape
                and attention_mask.dtype == expected.dtype)
    _cond = (
        (attention_mask == expected).all()
        if _meta_ok
        else torch.tensor(False, device=attention_mask.device)
    )
    torch._assert_async(_cond, 'unsupported attention mask')
    return process(attention_mask)
```

(b) 转换后版本：torch._assert_async 将检查保持在图中

**Figure 5.** 使用 torch.equal 的验证保护，其数据依赖的 bool 结果导致图断裂（a），以及转换后的版本（b）。

**Figure 6.** GraphMend 编译器集成到 Jaseci 管线中。管线（顶部）将 Python 源代码降低为统一中间表示（UniiR），包含 AST、符号表和 CFG。GraphMend（底部）分析入口点，检测图断裂，并在执行前应用 AST 转换以消除断裂。

在这项工作中，我们专注于三种常见的图断裂原因，概述消除它们的代码转换，并解释为什么在没有更高级 IR 上下文的情况下，字节码级修复具有挑战性。

##### 数据依赖的控制流

在 PyTorch 2 中，符号追踪使用 FakeTensor 对象构建 FX 图，假设控制流决策可以从静态信息（如张量形状或常量）推断出来。当条件依赖实际的张量数据时（例如，Figure 2(a) 中的 `if x.sum() > 0:`），编译器无法安全地评估它，因此 PyTorch 插入图断裂。我们可以通过使用 GPU 支持的张量操作（如 torch.where 或 torch.cond）来表达数据依赖的分支来修复它们。Figure 2 展示了同一函数的重写版本，其中使用 torch.where 消除了图断裂。

##### Python 副作用

产生副作用的操作（如 print 或日志调用）也会导致图断裂，因为它们与 Python 运行时交互，无法在函数式图中表示。将这些效果延迟到图执行完成之后可以在保留程序行为的同时移除断裂。在 Figure 4 中，我们展示了将 print 语句移到函数末尾如何允许整个函数保持在一个 FX 图中。

PyTorch 提供了一个内置机制，torch._dynamo.config.reorderable_logging_functions，它将注册的日志调用延迟到编译区域之后 [^35]。然而，它没有消除我们基准测试套件中的任何日志调用断裂。其合格性检查仅接受普通和内置函数类型，拒绝绑定的日志器方法 [^34]。因此，在保留日志输出的同时消除这些断裂需要在源代码级别延迟调用，在那里可以解析可调用对象。

##### 谓词化验证保护

真实世界模型中的一个常见模式是在继续计算之前验证张量属性，例如使用 torch.equal 检查注意力掩码是否与预期形状匹配（Figure 5(a)）。与数据依赖的控制流不同，验证保护在失败时引发异常且不产生张量输出，使得 torch.where 和 torch.cond 不适用。

我们通过将 Python 保护替换为 torch._assert_async 来修复这些问题，这是一种图原生断言，在运行时引发错误而不破坏追踪。如 Figure 5(b) 所示，转换有两个步骤。首先，Python 级检查验证匹配的形状和 dtype。这评估为 Python bool，Dynamo 静态保护它，不引入图断裂。此步骤是必要的，因为逐元素比较 (a == b).all() 使用广播，对于具有不同但可广播形状的张量会错误地返回 True，而 torch.equal 会返回 False。其次，如果形状和 dtype 匹配，torch.equal(a, b) 被重写为 (a == b).all()，产生一个传递给 torch._assert_async 的张量。

##### 源代码级转换范围之外的断裂

并非所有图断裂都可以通过重写源代码来消除。Table 2 中的两类断裂抵抗语义保持的源代码级转换。第一类是 tensor.item() 调用，它从张量中提取 Python 标量；结果值流入 Python 解释器，因此无论调用如何表达，后续计算都无法保持在 FX 图内。第二类是动态形状和数据依赖的操作符，如 torch.nonzero 或布尔掩码索引，其输出形状依赖于张量值；由于 FX 图捕获要求在追踪时符号化地知道形状，因此源代码的任何重写都无法消除这种数据依赖。这些断裂需要没有张量级等价物的运行时值，我们将它们留在 GraphMend 的范围之外。

##### 为什么在字节码级别自动化这些转换具有挑战性

自动化这些转换必须在 PyTorch 的字节码分析之前进行，但在字节码级别执行安全的转换具有挑战性，因为在编译期间会丢失大量高级语义信息。

当高级构造（如 if/else 或 while 循环）降低到字节码时，它们变成低级跳转指令，如 POP_JUMP_IF_FALSE 和 JUMP_BACKWARD。由于这些操作码在不同的控制流模式中重复使用，区分循环和条件以及识别它们的主体是非平凡的，通常需要对字节码进行部分逆向工程。在转换期间确保正确性进一步使这一过程复杂化。

此外，在字节码级别执行数据流分析很困难，因为 Python 使用基于栈的而非基于寄存器的模型。虽然变量操作本身是显式的，但中间表达式值从操作数栈推入和弹出，没有显式命名，在没有符号栈模拟的情况下模糊了计算值的流动。这种模拟为分析增加了复杂性和开销，而对具有显式变量绑定和控制流的更高级 AST 表示的分析要简单得多。

在字节码级别处理副作用也具有挑战性。虽然延迟内置 print 或日志器调用等操作可能是安全的，但 Python 的动态特性允许用户重新定义这些函数。确定调用是引用原始内置函数还是用户定义的覆盖需要跟踪符号绑定，这只能通过更高级的语义上下文实现。

因此，保留程序结构和数据依赖的更高级 IR 更适合自动应用这些转换。

## 4. GraphMend 编译器技术

在本节中，我们介绍我们的编译器技术 GraphMend，它使用 AST 级分析和转换自动化这些代码转换，以消除图断裂，同时保持语义等价性。该技术的实现如 Figure 6 所示，将在本节的其余部分详细说明。

### 4.1. Jaseci 编译管线

为了实现我们的编译器技术，我们基于 Jaseci 框架 [^27] [^28] [^11] 构建。Jaseci 接受标准 Python 程序并生成原生 Python 字节码，不需要对现有模型代码进行任何更改。它作为 PyPI 包分发，允许用户使用单个命令安装和运行他们的模型。如 Figure 6 的上半部分所示，Jaseci 将源代码解析为 AST，并逐步将其降低为 UniiR，这是一个将 AST、CFG 和符号表组合到单个结构中的统一中间表示，实现丰富的语法、语义和控制流分析。

我们的 GraphMend 编译器技术包含两个内置到 Jaseci 编译管线中的遍历，如 Figure 6 的下半部分所示：一个分析遍历，识别 TorchDynamo 入口点并分类可修复的图断裂，随后是 AST 转换遍历，执行合法性检查并按固定顺序应用转换。

### 4.2. Dynamo 入口点和断裂分析遍历

分析遍历首先定位使用 torch.compile 包装或装饰的函数或 nn.Module 对象，并将它们标记为 Dynamo 入口点；如果不存在，GraphMend 将交给常规编译管线。在每个入口点内，它然后根据第 3 节的源代码级模式，用其类别标记每个图断裂候选。当谓词的真值依赖运行时张量内容时，谓词是数据依赖的：要么它直接应用其结果依赖张量值的 Torch 操作（如 .sum()），要么对符号表和 CFG 的使用-定义分析 [^2] 将其中的名称追溯到这样的操作。函数参数不被假定为数据依赖，因此静态检查（如 hasattr）保持不变。

当条件主体是单个 raise 语句时，具有数据依赖谓词的条件被标记为验证保护，否则标记为数据依赖控制流；print 和支持的日志器调用被标记为副作用断裂。

这些标记选择 Table 1 的规则。对于规则，我们写 $\mathit{tensorize}(C)$ 表示与 Python 条件 $C$ 具有相同真值的张量值布尔；当没有已知转换时，$\mathit{tensorize}(C)$ 未定义。

**Table 1.** GraphMend 转换规则。仅当所有列出的合法性条件都成立时才应用规则；否则，保留原始区域。

| 规则 | 重写 | 合法性条件 |
| --- | --- | --- |
| \[Trap\] | if not C: raise E(msg)     $\Rightarrow$ torch.\_assert\_async($\mathit{tensorize}(C)$, uid + msg) | 保护主体仅包含 raise，且 $\mathit{tensorize}(C)$ 已定义。 |
| \[Where\] | if c: $S_{t}$; $K[e_{t}]$   else: $S_{f}$; $K[e_{f}]$     $\Rightarrow$ p = c; hoist($S_{t}$); hoist($S_{f}$);       $K[\texttt{torch.where}(p,e_{t},e_{f})]$ | 选择的值 $e_{t}$、$e_{f}$ 是具有匹配形状和 dtype 的张量表达式，且两者都不是 None。区域中的每个函数调用都通过 UniiR 解析到可检查的代码，分析验证其没有可观察的副作用、异常和图断裂诱导因素。 |
| \[Defer\] | $S_{1}$; f(args); $S_{2}$; return e     $\Rightarrow$ $S_{1}$; buf.push(f, clone(args)); $S_{2}$;      r = e; flush(buf); return r | 被调用者解析为内置 print 函数或支持的日志器，且未被重新绑定。其唯一可观察效果是控制台或日志输出。 |

**符号说明**。$S_{t}$ 和 $S_{f}$ 是 \[Where\] 执行的 true 和 false 分支的*设置语句*。$e_{t}$ 和 $e_{f}$ 是这些分支产生的值。$K$ 是消费分支值的公共操作，即赋值、返回或函数调用。$p$ 存储分支谓词。uid 标识由 \[Trap\] 引入的失败。buf 存储延迟的效果，clone 在原始调用点保留参数值，flush 按原始顺序重放效果。

### 4.3. AST 转换遍历

AST 转换遍历将 Table 1 中的规则应用于标记的图断裂区域。每个规则仅在可以从 UniiR 建立其所有合法性条件时才触发。否则，保留原始区域。

当在未采用路径上运行设置语句不改变程序可以观察到的任何内容时，该设置语句是*可提升的*。它不得包含 return、break 或 continue，且不得在到达它的值上引发异常。它执行的任何写入在未采用路径上也必须不可观察：写入的值仅在分支汇合处读取，通过对 UniiR 的逃逸检查验证在相反路径上从未读取，或者写入是幂等的，如设备移动或由其自身存在性检查保护的初始化。当每个被调用者通过 UniiR 解析且其主体通过相同检查时，语句可能包含函数调用。

#### 4.3.1. 谓词化陷阱降低转换

规则 \[Trap\] 将验证保护替换为图原生断言。对于 torch.equal(a,b)，GraphMend 首先检查张量是否具有相同的形状和 dtype，然后将条件转换为 (a == b).all()。需要元数据检查，因为逐元素比较可能会广播形状不匹配的张量，而 torch.equal 返回 false。

GraphMend 通过在生成的断言消息前添加唯一标识符并将编译后的调用包装在异常处理程序中（Table 1）来保留原始异常类型和消息。因为 torch._assert_async 引发 RuntimeError，处理程序识别标识符并使用原始消息重新引发原始异常类型。无关的运行时错误不变地传播。断言保留在 FX 图内，尽管其失败可能在下一个同步点而不是原始保护处报告。

#### 4.3.2. 谓词化数据依赖控制流转换

规则 \[Where\] 处理双向 if/else 条件，其分支（1）赋值相同变量，（2）返回兼容的张量值，或（3）使用不同位置参数调用相同函数（Table 1）。

重写用单个 torch.where 选择替换条件，该选择与周围的张量操作融合。重写后，区域中的每个语句都在两条路径上执行，因此每个语句都必须安全运行。对于分支内的函数调用，这通过 UniiR 解析被调用者并分析其主体来建立：当调用没有可观察的副作用、异常和图断裂诱导因素，或者其唯一写入是许可的（如由其自身存在性检查保护的初始化）时，允许该调用。无法解析和验证的调用会阻止规则。GraphMend 在重写前检查这些条件；如果任何条件无法建立，则保留原始条件。

Figure 3 中的 Phi-4 示例说明了这个过程。GraphMend 保留静态 hasattr 保护，提升记忆化初始化和幂等设备移动，使用 torch.where 选择不同的张量，并发出一次共享的 register_buffer 调用。

PyTorch 还提供 torch.cond，其分支可以调用不同的函数，但必须是纯函数且完全可捕获 [^40]，因此可修复分支中的记忆化初始化和设备移动无论如何都需要提升。在提升形式上，两个操作符都移除了断裂，但 torch.cond 为分支分发添加了 CPU-GPU 同步，并禁用其区域的 CUDA 图捕获 [^41]，而 torch.where 通过单次启动将选择保持在 GPU 上。torch.cond 可能仍适合大量分歧的分支；我们的套件中没有出现这种情况（§ 5.3）。

#### 4.3.3. 延迟副作用转换

规则 \[Defer\] 应用于解析为内置 print 函数或支持的日志器且其返回值未使用的调用。这些调用仅产生控制台或日志输出，不影响程序状态或计算值。GraphMend 通过符号表验证它们的绑定。如果函数已被重新分配或遮蔽，则调用保持不变。

在原始调用点，GraphMend 记录被调用者及其评估的参数。张量参数被克隆以保留其值免受后续突变的影响。记录的调用在编译后的张量计算完成后按 FIFO 顺序重放。条件内的调用仅在该路径执行时记录。如果封闭函数返回值，GraphMend 存储结果，重放延迟的调用，然后返回存储的值。

#### 4.3.4. 转换顺序

GraphMend 首先应用 \[Trap\]，然后是 \[Where\]，最后是 \[Defer\]。陷阱降低首先运行，因为分支局部 raise 否则会阻止控制流转换。一旦降低，其张量断言可以以封闭分支谓词为条件。控制流转换接下来运行，因为它可能重构分支、合并调用并引入新的返回路径。副作用最后延迟，在最终控制流和返回结构已知之后。### 4.4. 语义保持

GraphMend 保持了模型的可观察行为：张量输出、可见状态、控制台和日志输出的内容与顺序，以及抛出的异常及其类型和消息。转换仅在 Table 1 中的所有条件在 UniiR 上都成立时才应用；否则该区域保持不变，因此无法证明安全修复的断裂会保留在程序中。

当合法性条件成立时，每条规则都不会改变模型的可观察行为。\[Where\] 仅在未选择的路径上添加不会抛出异常且不写入任何可见内容的工作，并选择所选分支的值。提升（Hoisting）可能以有限的方式偏离原始执行，而合法性条件将这些偏离限制在模型无法观察到的状态。提升缓存的初始化，例如 Figure 3(a) 中的缓存张量 self.long\_inv\_freq，可能会比原始程序更早地创建该张量。这是安全的，因为规则仅在写入的状态保持在模块内、计算是确定性的且不会抛出异常时才接受此类写入。谓词仍然选择相同的张量，因此模型输出不会改变。对于推理，未选择的 torch.where 输入也可能包含 NaN 或 Inf 值，但这些值永远不会到达返回的张量。任何可能抛出异常、改变可观察状态或在未选择路径上泄漏无效值的分支都无法通过合法性检查，因此不会被转换。\[Trap\] 保持了保护（guard）的结果，因为 $\mathit{tensorize}(C)$ 具有 C 的真值，且处理程序恢复了原始异常。\[Defer\] 在调用点记录参数值，仅在执行的路径上记录，并在正常和异常退出时以 FIFO 顺序刷新它们。异常会结束当前的 FX 图，因此在异常之前记录的调用会在该图退出时、异常被重新抛出之前被重放。尚未到达的调用永远不会被记录。这些规则按其固定顺序组合，每条规则都会在重写的代码上重新检查其条件。

Table 2. 基准测试套件，包含图断裂数量、原因、修复率，以及在 RTX 3090、A40 和 H100 GPU 上使用 GraphMend 修复图断裂相对于 PyTorch 2 管线的冷启动和稳态前向传递加速。

<table><tbody><tr><td></td><td></td><td></td><td></td><td colspan="3">冷启动</td><td colspan="3">稳态</td></tr><tr><td>模型</td><td>断裂数</td><td>断裂原因</td><td>修复率(%)</td><td>3090</td><td>A40</td><td>H100</td><td>3090</td><td>A40</td><td>H100</td></tr><tr><td colspan="10">下载量 Top 30（30 个中有 3 个出现图断裂）</td></tr><tr><td>clap-htsat-fused <sup><a href="#fn:57">57</a></sup></td><td>4</td><td>DS (4)</td><td>0</td><td colspan="6">N/A</td></tr><tr><td>chronos-bolt-small <sup><a href="#fn:3">3</a></sup></td><td>6</td><td>LC (6)</td><td>100</td><td>4.64 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>4.68 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.15 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>whisper-large-v3 <sup><a href="#fn:45">45</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.34 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>6.23 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.18 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td colspan="10">Top 100 热门模型（100 个中有 16 个出现图断裂）</td></tr><tr><td>t5-small <sup><a href="#fn:46">46</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.49 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.40 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>6.23 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>bart-large-cnn <sup><a href="#fn:23">23</a></sup></td><td>7</td><td>DC (4) + LC (3)</td><td>100</td><td>21.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>20.22 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>24.1 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.11 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.17 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>t5-base <sup><a href="#fn:46">46</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>2.27 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.35 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.2 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>whisper-small <sup><a href="#fn:45">45</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>4.34 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.18 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.42 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>inclusively-reformulation-it5 <sup><a href="#fn:15">15</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.02 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.80 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.98 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.05 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>whisper-base <sup><a href="#fn:45">45</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>2.49 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.61 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>stella-en-400M-v5 <sup><a href="#fn:60">60</a></sup></td><td>4</td><td>DO + DS</td><td>0</td><td colspan="6">N/A</td></tr><tr><td>bart-base <sup><a href="#fn:23">23</a></sup></td><td>7</td><td>DC (4) + LC (3)</td><td>100</td><td>11.87 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>11.39 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>11.5 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.15 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.14 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.19 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>MoLFormer-XL-both-10pct <sup><a href="#fn:49">49</a></sup></td><td>5</td><td>VG (5)</td><td>100</td><td>7.71 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>7.35 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>6.81 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.11 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>rebel-large <sup><a href="#fn:19">19</a></sup></td><td>7</td><td>DC (4) + LC (3)</td><td>100</td><td>19.86 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>21.90 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>23.20 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.14 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.14 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>layoutlmv3-base <sup><a href="#fn:17">17</a></sup></td><td>2</td><td>LC (2)</td><td>100</td><td>23.24 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>22.59 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>25.18 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.05 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>t5-3b <sup><a href="#fn:46">46</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.01 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.88 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.59 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>grounding-dino-tiny <sup><a href="#fn:24">24</a></sup></td><td>17</td><td>DS (3) + DO (3) + DC (11)</td><td>58</td><td>5.20 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.19 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.50 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.08 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>opus-mt-fr-en <sup><a href="#fn:53">53</a></sup></td><td>6</td><td>DC (3) + LC (3)</td><td>100</td><td>13.16 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>12.80 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>14.80 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>Florence-2-large <sup><a href="#fn:58">58</a></sup></td><td>7</td><td>DC (7)</td><td>100</td><td>1.95 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.55 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>4.39 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.19 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.21 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.23 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>grounding-dino-base <sup><a href="#fn:24">24</a></sup></td><td>17</td><td>DS (3) + DO (3) + DC (11)</td><td>58</td><td>5.17 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.36 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.60 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.05 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td colspan="10">65 个随机采样模型（65 个中有 8 个出现图断裂）</td></tr><tr><td>Phi-4-mini-instruct <sup><a href="#fn:31">31</a></sup></td><td>5</td><td>DC (5)</td><td>100</td><td>3.60 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.90 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>4.33 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.14 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.13 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>Qwen-Audio-Chat <sup><a href="#fn:8">8</a></sup></td><td>2</td><td>DC (2)</td><td>100</td><td>2.76 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.27 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.60 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.15 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.16 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.18 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>biogpt <sup><a href="#fn:25">25</a></sup></td><td>2</td><td>DC (2)</td><td>100</td><td>2.63 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>2.86 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.58 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.11 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.14 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.16 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>blenderbot-400M-distill <sup><a href="#fn:29">29</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.21 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.85 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>4.17 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>flan-t5-large <sup><a href="#fn:9">9</a></sup></td><td>3</td><td>LC (3)</td><td>100</td><td>3.27 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.27 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>3.51 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>tiny-random-PegasusForCausalLM <sup><a href="#fn:12">12</a></sup></td><td>2</td><td>LC (2)</td><td>100</td><td>2.72 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>4.09 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>5.29 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.34 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.37 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.39 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>longformer-base-4096 <sup><a href="#fn:6">6</a></sup></td><td>5</td><td>LC (3) + TI (2)</td><td>40</td><td>2.53 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.95 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.80 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.05 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1.06 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>moe-minicpm-x4-base <sup><a href="#fn:5">5</a></sup></td><td>15</td><td>DS (15)</td><td>0</td><td colspan="6">N/A</td></tr></tbody></table>

断裂原因缩写：DC = 数据依赖的控制流；LC = 日志调用；DS = 动态形状操作；DO = 数据依赖的操作；VG = torch.equal 验证保护；TI = tensor.item() 调用。

## 5\. 评估

我们在出现图断裂的真实世界模型上评估 GraphMend。我们的目标是量化 (i) GraphMend 消除可修复断裂的频率，(ii) 这些修复后的端到端改进，以及 (iii) 决定改进幅度的因素。

##### 实验设置

我们使用 Jaseci 框架 [^27] [^28] 实现 GraphMend。我们将使用标准 PyTorch 2 和 TorchInductor [^4] 作为后端的原始未修改模型与启用 GraphMend 的相同模型进行比较。实验使用 NVIDIA RTX 3090、A40 和 H100 GPU，配置完全相同。我们对所有实验使用 PyTorch 2.12、Transformers 4.52.4、CUDA 12.6 和 Triton 3.7 版本。我们将每个融合区域捕获到 CUDA 图 [^14] 中。每个 CUDA 图通过单次启动重放，以在分析图断裂时隔离 GPU 执行时间。批次大小针对每个模型约占 GPU 内存的 70%；原始和修复后的模型使用相同的批次大小和输入。文本模型使用贪婪解码生成 100 个输出 token。

##### 基准测试套件

为了构建我们的基准测试套件，我们选择了 195 个 Hugging Face [^18] 模型，涵盖 Top 100 热门模型、下载量 Top 30 模型，以及 65 个随机采样的模型，跨越不同的架构和任务类别。在 195 个模型中，27 个（13.8%）出现图断裂。我们保留所有 27 个模型用于评估。Table 2 总结了生成的套件，包括每个模型的图断裂数量和原因。类似的方法在先前的工作 [^4] 中也被使用。

##### 分析方法

我们使用 PyTorch Profiler [^42] 分析前向传递执行。对于每个模型，我们对原始版本和图断裂修复版本进行 10 次迭代评估：1 次冷启动迭代，随后 9 次热身迭代。我们将第一次迭代的前向传递执行延迟报告为冷启动延迟，将后续九次迭代的平均值报告为稳态延迟。分析器记录 CPU、CUDA 和算子级事件，我们使用 Chrome 的 trace viewer 进行分析。

### 5.1. GraphMend 修复图断裂的能力

我们在包含 27 个模型的完整基准测试套件上评估 GraphMend 在修复图断裂方面的有效性。如 Table 2 所示，GraphMend 完全消除了 21 个模型中的所有图断裂，并部分修复了其他 3 个模型。只有 3 个模型完全未被修复。总体而言，GraphMend 在整个套件中消除了 147 个图断裂中的 107 个（73%）。

由数据依赖的控制流（基于张量值的 if/else）、日志/打印副作用和验证保护引起的图断裂都通过这三种转换得到解决。剩余的未修复断裂由 tensor.item() 调用和动态形状操作引起，这些无法通过代码转换解决，因为它们需要在运行时获取没有张量级等价物的值。

##### 输出正确性验证

我们使用相同的输入比较所有 24 个完全或部分可修复模型的原始版本和 GraphMend 转换版本。所有 FP32 输出都是位相同的，并且每个生成模型的贪婪解码 token 序列都是相同的。这些结果提供了经验证据，表明 GraphMend 在评估的工作负载上保持了数值输出。

对于随后的性能分析，我们报告在 24 个图断裂完全或部分消除的模型上的结果。

### 5.2. 冷启动加速

我们将冷启动加速衡量为编译后第一次前向传递期间原始延迟与修复后前向传递延迟的比率，此时 CUDA 图必须被记录和缓存。

Table 2 显示了在 RTX 3090、A40 和 H100 GPU 上对所有 24 个模型的结果。我们观察到从 2 倍到 26 倍的加速（平均 5 倍）。每个模型都显示出显著的改进，无论断裂类型如何。这种模式在所有三个 GPU 上都是一致的，证实了冷启动开销是编译管线中的软件级瓶颈，独立于 GPU 硬件。

在冷启动时，每个断裂在测量的前向传递内触发 Dynamo 跟踪和下一个 FX 子图的后端编译，而无断裂的前向传递在执行开始之前完成跟踪和编译。这就是为什么具有更多图断裂的模型往往获得更高的冷启动加速；详细的 trace 级分析出现在 § 5.5 中。

bart-large-cnn 模型说明了这种开销的幅度。它的 7 个图断裂将前向传递分成 8 个 FX 子图，每个子图在执行首次到达时被编译。修复它们将第一次前向传递延迟从 12.18 秒减少到 580 毫秒，实现 21 倍加速。在原始 trace 中，子图的后端编译占此延迟的 80%，Dynamo 图捕获和设备同步占另外 17%，GPU 执行占其余部分。

![Refer to caption](https://arxiv.org/html/2509.16248v5/original_trace_breakdown.png)

(a)

(a) 稳态 – 原始模型

(b) 冷启动 – 原始模型

(c) 稳态 – 修复后模型

(d) 冷启动 – 修复后模型

Figure 8. 在 A40 GPU 上运行的 Qwen-Audio-Chat 模型的 CPU/GPU 活动时间 trace。原始模型由于 D2H 内存拷贝和 CPU 回退，在图执行之间显示 GPU 空闲期，而修复后的模型显示连续的 GPU 活动。

### 5.3. 稳态前向传递加速

我们将稳态加速衡量为第一次迭代之后运行期间原始延迟与修复后前向传递延迟的比率，此时 CUDA 图已经被编译和缓存以供重放。

Table 2 显示了在 RTX 3090、A40 和 H100 GPU 上的稳态加速。所有模型都显示出稳态加速，范围从 1.05 倍到 1.39 倍。与冷启动结果不同，稳态改进的幅度因模型而异，取决于图断裂的类型。

具有数据依赖控制流断裂的模型显示出最大的收益。这是因为每个此类断裂都会强制设备同步和 D2H 内存拷贝，以便 Python 可以评估依赖于张量的条件，在此序列期间使 GPU 空闲（§ 5.5）。修复这些断裂允许前向传递作为单个连续的 CUDA 图执行而不中断。此外，消除图断裂使 TorchInductor 能够跨前断裂边界融合内核，进一步减少内核启动次数并提高稳态性能。

由于 \[Where\] 执行两个提升的分支，我们通过比较 Phi-4-mini-instruct 的三个版本来量化谓词化的成本：原始的图断裂代码、手动修复的单分支版本和 GraphMend 的 torch.where 重写。它们的稳态 GPU 繁忙时间分别为 100.407 毫秒、99.604 毫秒和 99.643 毫秒。几乎相同的单分支和 GraphMend 时间显示执行两个分支不会产生有意义的额外 GPU 工作。在整个套件中，没有重写导致减速：Table 2 中的每个稳态结果至少快 1.05 倍。

仅有日志断裂的模型显示出较小但一致的收益。在我们观察到的模型中，日志调用仅涉及纯 Python 字符串（例如，logger.warning\_once("deprecated...")），因此不需要将张量值传输到 CPU。但是，如果日志调用涉及张量值（例如，记录 x.max()），则会强制执行类似于数据依赖断裂的 D2H 内存拷贝。即使没有 D2H 同步，消除日志断裂仍然减少了单独的 CUDA 图启动次数，并允许跨前断裂边界的内核融合。

值得注意的是，tiny-random-PegasusForCausalLM 显示出 1.39 倍加速。由于该模型非常小（64 个算子），图断裂的固定成本占运行时间的很大一部分，因此消除它们每次前向传递都会产生很大的加速。这一结果在所有 GPU 上都是一致的。

### 5.4. 吞吐量改进

Figure 9. 基准测试套件中的吞吐量收益。

我们将吞吐量改进衡量为修复图断裂后推理吞吐量（例如，生成模型的每秒 token 数，编码器的每秒样本数）的百分比增长。如 Figure 9 所示，我们观察到跨模型最高达 15% 的吞吐量改进。结果在所有 RTX 3090、A40 和 H100 GPU 上都是一致的。

吞吐量收益小于稳态前向传递收益，因为端到端推理涉及的不仅仅是前向传递。对于自回归模型，每个输出 token 都需要单独的解码步骤，该步骤受内存带宽而非计算限制。除此之外，标记化、采样和 CPU 端调度都增加了 GraphMend 不影响的时间。根据 Amdahl 定律，端到端吞吐量改进受在前向传递中花费的时间比例限制。

这就是为什么 Florence-2-large 显示出最高的吞吐量收益（15%）：作为一个视觉-语言模型，它的前向传递是通过视觉编码器的单次非自回归传递，使其成为总推理时间的较大部分。相比之下，像 Qwen-Audio-Chat（8%）和 Phi-4-mini-instruct（6%）这样的自回归模型将大部分时间花在解码循环中，因此即使前向传递更快，吞吐量改进也较少。这两个模型之间的差异反映了图断裂位置：Qwen-Audio-Chat 中的断裂发生在函数中间，其影响更大，而 Phi-4-mini-instruct 中的断裂发生在早期。

### 5.5. 图断裂的开销分析

第 5.2 节和第 5.3 节将加速归因于 CUDA 图记录开销和 CPU-GPU 同步。在本节中，我们通过分析在 A40 GPU 上的 Qwen Audio Chat 的分析器 trace 在 trace 级别验证此归因，该模型包含由数据依赖控制流引起的两个图断裂。为了进行一致的比较，所有活动图（Figures 8(a)–8(d)）都显示了原始模型中第一次和第二次 CUDA 图执行之间的时间间隔；修复后的模型使用相同的间隔。

##### 稳态运行开销分析

Figure 7(a) 显示了原始模型的分析器 trace。由于 2 个图断裂，前向传递被分成 3 个 CUDA 图。在第一次和第二次 FX 图执行之间，我们观察到：(1) 一个 cudaStreamSynchronize 阻塞 CPU 直到第一个图完成，(2) 一个设备到主机的内存拷贝，传输 Python 条件所需的张量值，以及 (3) 在 eager 模式下 CPU 端评估 if 条件。在整个序列期间，GPU 处于空闲状态，如 Figure 8(a) 所证实。应用 GraphMend 后，trace（Figure 7(b)）显示一个连续的 CUDA 图，没有间隙。同步、内存拷贝和 eager 模式评估都消失了。Figure 8(c) 证实 GPU 活动在整个前向传递期间保持不中断。

##### 冷运行开销分析

冷运行 trace 揭示了稳态中不存在的额外开销。在原始模型（Figure 8(b)）中，Dynamo 仅在前向传递执行开始之前跟踪并编译第一个子图。当前向传递执行到达断裂时，它回退到 eager 模式，并且下一个子图的 Dynamo 跟踪和后端编译在前向传递中间运行，而 GPU 处于空闲状态。这在每个断裂处重复，因此在冷运行期间 GPU 空闲时间远远超过 GPU 活动时间。在修复后的模型（Figure 8(d)）中，Dynamo 在前向传递执行开始之前将整个前向传递作为一个图进行跟踪和编译，因此执行本身不包含编译工作。修复后的冷运行中的总 GPU 空闲时间短于原始模型运行。
### 5.6. 服务框架的全图捕获

服务框架对模型代码提出了严格的要求：vLLM 要求模型代码能够通过 Dynamo 捕获为完整图（torch.compile(fullgraph=True)），以使用其编译和 CUDA 图重放路径 [^54]，而 SGLang 的分段 CUDA 图同样依赖于对模型前向传递的 torch.compile 追踪 [^51]。即使只有一个图断裂的模型也无法满足这一要求 [^54] [^39]。对于表 2 中完全修复的 21 个模型，我们尝试在原始模型和 GraphMend 修复后的模型上使用 torch.compile(fullgraph=True)，并使用 backend="eager" 以将 Dynamo 的图捕获与后端编译隔离。所有原始模型均失败，而所有修复后的模型均成功，证实了图断裂的消除。

我们通过 vLLM 的 Transformers 后端运行修复后的 Phi-4-mini 模型 [^56]。修复清除了图断裂，但 vLLM 随后拒绝该模型，因为 Hugging Face 的旋转嵌入在 forward 内部修改了 inv\_freq 缓冲区，而这在 CUDA 图重放下被 vLLM 禁止。这是一个与图断裂无关的运行时约束；vLLM 自己手写的模型通过在初始化时预计算旋转缓存来避免这一问题。在手动应用此预计算后，修复后的模型在 vLLM 中端到端运行，输出一致。因此，GraphMend 消除了直接服务这些模型的图捕获障碍，仅留下特定于框架的运行时约束。

### 5.7. GraphMend 编译开销

图 10. GraphMend 相对于标准 Python 在 24 个模型上的编译开销分布。

为了衡量 GraphMend 编译器分析和转换的开销，我们比较了通过 GraphMend 执行的每个模型与在标准 Python 下运行的相同模型脚本的端到端挂钟时间。两种配置执行相同的脚本和相同的输入，仅在执行前是否应用 GraphMend 编译管线上有所不同。我们评估了冷运行（编译器缓存为空，所有处理过程都执行）和缓存运行（重用生成的产物）。如图 10 所示，冷运行产生平均 11.5% 的开销，而缓存运行仅产生 1.1% 的开销。冷开销对应于每个模型大约 0.5 秒的固定一次性编译成本，因此对于运行时间更长的工作负载会减少。在缓存后，分布也变得高度集中在零附近，表明 GraphMend 的大部分编译成本仅在首次执行时产生，并在后续运行中基本摊销。

## 6. 相关工作

表 3. GraphMend 与相关转换框架的比较。$\checkmark$ 表示完全支持，$\sim$ 表示部分支持。

| 特性 | AutoGraph | MagPy | TensorSSA | GraphMend |
| --- | --- | --- | --- | --- |
|  | [^32] | [^59] | [^26] |  |
| 支持标准 PyTorch 2 管线 |  |  |  | $\checkmark$ |
| 利用源级语义进行分析 | $\checkmark$ | $\checkmark$ |  | $\checkmark$ |
| 在运行时之前执行代码转换 | $\checkmark$ |  | $\checkmark$ | $\checkmark$ |
| 静态解析数据依赖的控制流，无需运行时分发 | $\sim$ | $\sim$ |  | $\checkmark$ |
| 将副作用（print/logger）延迟到编译区域之后 | $\sim$ |  |  | $\checkmark$ |
| 处理基于 raise 的验证保护 |  |  |  | $\checkmark$ |
| 保持准确的 Python 执行语义 |  | $\checkmark$ | $\checkmark$ | $\checkmark$ |

PyTorch 长期以来一直试图在性能与 Python 灵活性之间取得平衡。TorchScript 支持提前图捕获，但难以处理数据依赖的控制流 [^44] [^43]，而 PyTorch 2 的 TorchDynamo [^4] [^33] 仍然会引入图断裂。GraphMend 通过在执行前转换 Python AST 来解决这些断裂，同时保持标准的 PyTorch 2 编译管线。

AutoGraph [^32] 也在源级别重写 Python 控制流。然而，它针对 TensorFlow，其中 Python 条件语句无法在图中直接执行，并且在几个方面与 GraphMend 不同。首先，它仅处理数据依赖的控制流（GraphMend 三种转换类别之一），并将条件语句广泛转换为运行时分发代码，而 GraphMend 使用静态使用-定义分析仅重写依赖于张量数据的谓词。其次，AutoGraph 将 print 转换为 tf.print，但将其保留在图中的原始位置，在该位置打印 GPU 张量可能会导致同步；GraphMend 将 print 和 logger 效果延迟到编译区域之后，并额外处理基于 raise 的验证保护。第三，AutoGraph 将程序转换为 TensorFlow 图语义，而 GraphMend 必须消除 Dynamo 的 eager 回退，同时保持完整的 Python 行为，包括输出、副作用、状态更新和异常。

MagPy [^59] 用运行时捕获机制替代 TorchDynamo，该机制记录一次执行，保护其假设，并在假设失败时重新编译。它不会移除数据依赖的控制流；而是将断裂移入运行时作为 If 节点，这需要后端支持图级控制流，否则会回退到 eager 执行。它也未处理 print 和 logger 调用以及基于 raise 的验证保护。相反，GraphMend 在源级别重写引起断裂的构造，因此未修改的 TorchDynamo 和后端栈可以捕获并优化完整的图。

TensorSSA [^26] 通过在 TorchScript 路径上基于自定义 SSA 的 IR 来消除张量变异，仅在图捕获之后运行；因此它是互补的，因为 GraphMend 扩大了可用于捕获后优化的图，同时直接在 Python AST 上应用 SSA 启发的重写。更广泛地说，图优化器 [^10] [^7] [^22] [^50] [^21] [^30] 假设完整的图已经存在；GraphMend 重构源代码以提供完整图。由于这些系统针对不同的编译器栈，直接的实证比较会将框架差异与图断裂修复的效果混淆；因此，我们的评估针对标准 PyTorch 2 管线隔离了该效果。

## 7. 结论

我们提出了 GraphMend，一种用于 PyTorch 的编译器技术，系统性地消除常见的 FX 图断裂。通过重构数据依赖的控制流、Python 副作用和验证保护等代码构造，它减少了编译管线中的碎片化，并使 TorchDynamo 能够捕获更大、统一的图。我们对 27 个 Hugging Face 模型的评估表明，我们消除了 73% 的所有图断裂，在 NVIDIA GPU 上实现了高达 26 倍的冷启动加速。

## 附录 A 工件附录

### A.1. 摘要

GraphMend 工件包含表 2 中 27 个模型的编译器实现和评估脚本。它支持 § 5 中的三个主张：

- C1：GraphMend 修复图断裂，同时保持原始模型的输出。
- C2：对于 GraphMend 消除所有图断裂的模型，可以使用 torch.compile 与 fullgraph=True 进行捕获，满足依赖于全图捕获的现代服务框架的关键先决条件。
- C3：修复图断裂通过减少冷启动和稳态前向传递延迟来提高 PyTorch 2 执行性能。

C1 和 C2 可以在 CPU 或 GPU 上运行，而 C3 需要 NVIDIA GPU。工件可在 [https://github.com/savini98/CGO/_AE/_GraphMend](https://github.com/savini98/CGO_AE_GraphMend) 获得。

### A.2. 工件检查清单（元信息）

- 程序：在 Jaseci/Jac 编译器中实现的 GraphMend。
- 模型：表 2 中的 27 个 Hugging Face 模型。
- 数据集：无。原始模型和修复后的模型使用相同的输入。
- 软件：Docker、Python 3.13、PyTorch 2.12.1、Transformers 4.52.4；C3 另外使用 CUDA 12.6 和 Triton 3.7。
- 硬件：C1 和 C2 需要至少 20 GB RAM 和 60 GB 可用磁盘空间；推荐 100 GB 可用磁盘空间。C3 需要相同的资源以及支持 CUDA 的 NVIDIA GPU。§ 5 中报告的性能结果在 RTX 3090、A40 和 H100 GPU 上收集。
- 指标：图断裂计数、输出等价性、全图捕获、冷启动延迟和稳态延迟。
- 时间：C1 和 C2 大约需要 10-12 小时。C3 在一个 GPU 上对 10 个模型子集大约需要 5 小时，对完整模型集大约需要 12 小时。
- 可用性：[https://github.com/savini98/CGO/_AE/_GraphMend](https://github.com/savini98/CGO_AE_GraphMend)；归档 DOI：[zenodo.22242705](https://doi.org/10.5281/zenodo.22242705)。

### A.3. 描述

##### 硬件和软件。

Docker 是推荐的执行路径，并固定软件环境。需要至少 20 GB RAM 和 60 GB 可用磁盘空间，推荐 100 GB 可用磁盘空间。C1 和 C2 可以在 CPU 或 GPU 上执行。C3 可以在任何支持 CUDA 的 NVIDIA GPU 上执行。§ 5 中报告的性能结果在 RTX 3090、A40 和 H100 GPU 上收集。这些特定的 GPU 仅在重现论文中相应的硬件配置时需要；它们不是运行 C3 所必需的。

##### 模型和输入。

工件评估表 2 中报告的相同 27 个模型。原始版本和 GraphMend 修复后的版本接收相同的输入，允许直接比较图断裂计数和模型输出。

### A.4. 安装

克隆仓库并构建 Docker 镜像：

```
git clone --recurse-submodules https://github.com/savini98/CGO_AE_GraphMend
cd CGO_AE_GraphMend
docker build -f artifact/Dockerfile -t graphmend .
```

### A.5. 实验工作流

##### C1：修复图断裂。

运行：

```
docker run --rm graphmend c1
```

对于每个模型，C1 报告 GraphMend 前后的图断裂，并比较原始输出和修复后的输出。正确性与图断裂修复一起评估，因为只有在保持模型输出时，转换才被视为有效修复。

##### C2：全图捕获。

运行：

```
docker run --rm graphmend c2
```

C2 将 torch.compile(fullgraph=True) 应用于原始模型和修复后的模型。如 § 5.6 中所述，使用 eager 后端将 TorchDynamo 图捕获与后端编译隔离。

##### C3：GPU 性能。

运行：

```
docker run --rm --gpus all graphmend c3
```

C3 遵循 § 5 的分析方法。每个模型执行 10 次前向传递迭代，第一次迭代报告为冷启动，后续九次用于稳态延迟。每个模型还生成五个分析器跟踪。

基础 C3 命令评估具有代表性的 10 个模型子集，大约需要 5 小时。这使用与完整评估相同的分析过程，同时减少了评估时间。要运行完整模型集：

```
docker run --rm --gpus all graphmend c3 --full
```

完整的 C3 工作流在一个 GPU 上大约需要 12 小时。

### A.6. 评估和预期结果

##### C1.

C1 报告 GraphMend 前后的图断裂数量，并比较原始模型和修复后模型的输出。结果的图断裂消除和正确性结果可以与表 2 和 § 5.1 进行比较。artifact/README.md 中记录了已知的配置依赖的个别断裂计数差异。

##### C2.

C2 报告原始模型和修复后的模型是否可以使用 torch.compile 与 fullgraph=True 进行捕获。结果可以与 § 5.6 中的全图捕获结果进行比较。

##### C3.

C3 报告原始模型和修复后模型的冷启动和稳态前向传递延迟。结果的性能趋势可以与表 2 中的结果进行比较。确切的延迟和加速值可能因 GPU 和系统配置而异。

### A.7. 实验定制

通过在命令后附加模型名称，可以在单个模型上运行 C1。C3 使用基础命令运行 10 个模型子集；--full 运行完整的评估集。artifact/README.md 中记录了已知的配置依赖差异。

[^1]: A. Agrawal, A. N. Modi, A. Passos, A. Lavoie, A. Agarwal, A. Shankar, I. Ganichev, J. Levenberg, M. Hong, R. Monga, and S. Cai TensorFlow eager: a multi-stage, python-embedded dsl for machine learning. External Links: 1903.01855, [Link](https://arxiv.org/abs/1903.01855) Cited by: §1.

[^2]: A. V. Aho, M. S. Lam, R. Sethi, and J. D. Ullman Compilers: principles, techniques, and tools. 2nd edition, Addison-Wesley. Cited by: §4.2.

[^3]: A. F. Ansari, L. Stella, C. Turkmen, X. Zhang, P. Mercado, H. Shen, O. Shchur, S. S. Rangapuram, S. Pineda Arango, S. Kapoor, J. Zschiegner, D. C. Maddix, M. W. Mahoney, K. Torkkola, A. Gordon Wilson, M. Bohlke-Schneider, and Y. Wang Chronos: learning the language of time series. Transactions on Machine Learning Research. External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=gerNCVqqtR) Cited by: Table 2.

[^4]: J. Ansel, E. Yang, H. He, N. Gimelshein, A. Jain, M. Voznesensky, B. Bao, P. Bell, D. Berard, E. Burovski, G. Chauhan, A. Chourdia, W. Constable, A. Desmaison, Z. DeVito, E. Ellison, W. Feng, J. Gong, M. Gschwind, B. Hirsh, S. Huang, K. Kalambarkar, L. Kirsch, M. Lazos, M. Lezcano, Y. Liang, J. Liang, Y. Lu, C. K. Luk, B. Maher, Y. Pan, C. Puhrsch, M. Reso, M. Saroufim, M. Y. Siraichi, H. Suk, S. Zhang, M. Suo, P. Tillet, X. Zhao, E. Wang, K. Zhou, R. Zou, X. Wang, A. Mathews, W. Wen, G. Chanan, P. Wu, and S. Chintala PyTorch 2: faster machine learning through dynamic python bytecode transformation and graph compilation. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, ASPLOS '24, New York, NY, USA, pp. 929–947. External Links: ISBN 9798400703850, [Link](https://doi.org/10.1145/3620665.3640366), [Document](https://dx.doi.org/10.1145/3620665.3640366) Cited by: §1, §1, §1, §2, §2, §5, §5, §6.

[^5]: babybirdprd Babybirdprd/moe-minicpm-x4-base. Note: [https://huggingface.co/babybirdprd/moe-minicpm-x4-base](https://huggingface.co/babybirdprd/moe-minicpm-x4-base) Cited by: Table 2.

[^6]: I. Beltagy, M. E. Peters, and A. Cohan Longformer: the long-document transformer. arXiv:2004.05150. Cited by: Table 2.

[^7]: T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, H. Shen, M. Cowan, L. Wang, Y. Hu, L. Ceze, C. Guestrin, and A. Krishnamurthy TVM: an automated end-to-end optimizing compiler for deep learning. In Proceedings of the 13th USENIX Symposium on Operating Systems Design and Implementation (OSDI), pp. 578–594. Cited by: §6.

[^8]: Y. Chu, J. Xu, X. Zhou, Q. Yang, S. Zhang, Z. Yan, C. Zhou, and J. Zhou Qwen-audio: advancing universal audio understanding via unified large-scale audio-language models. arXiv preprint arXiv:2311.07919. Cited by: Table 2.

[^9]: H. W. Chung, L. Hou, S. Longpre, B. Zoph, Y. Tay, W. Fedus, E. Li, X. Wang, M. Dehghani, S. Brahma, A. Webson, S. S. Gu, Z. Dai, M. Suzgun, X. Chen, A. Chowdhery, S. Narang, G. Mishra, A. Yu, V. Zhao, Y. Huang, A. Dai, H. Yu, S. Petrov, E. H. Chi, J. Dean, J. Devlin, A. Roberts, D. Zhou, Q. V. Le, and J. Wei Scaling instruction-finetuned language models. arXiv. External Links: [Document](https://dx.doi.org/10.48550/ARXIV.2210.11416), [Link](https://arxiv.org/abs/2210.11416) Cited by: Table 2.

[^10]: O. Community StableHLO and openxla. External Links: [Link](https://openxla.org/) Cited by: §6.

[^11]: J. L. Dantanarayana, Y. Kang, K. Sivasothynathan, C. Clarke, B. Li, S. Kashmira, K. Flautner, L. Tang, and J. Mars MTP: a meaning-typed language abstraction for ai-integrated programming. External Links: 2405.08965, [Link](https://arxiv.org/abs/2405.08965) Cited by: §1, §4.1.

[^12]: H. Face Hf-internal-testing/tiny-random-pegasusforcausallm. Note: [https://huggingface.co/hf-internal-testing/tiny-random-PegasusForCausalLM](https://huggingface.co/hf-internal-testing/tiny-random-PegasusForCausalLM) Accessed: 2025-09-12; internal testing minimal model Cited by: Table 2.

[^13]: A. Ghosh, A. Nayak, A. Panwar, and A. Basu PyGraph: robust compiler support for cuda graphs in pytorch. External Links: 2503.19779, [Link](https://arxiv.org/abs/2503.19779) Cited by: §2.

[^14]: A. Gray Getting started with CUDA graphs. Note: NVIDIA Technical BlogAccessed: 2026-04-06 External Links: [Link](https://developer.nvidia.com/blog/cuda-graphs/) Cited by: §5.

[^15]: S. Greco, M. La Quatra, L. Cagliero, and T. Cerquitelli Towards ai-assisted inclusive language writing in italian formal communications. ACM Trans. Intell. Syst. Technol. 16 (4). External Links: ISSN 2157-6904, [Link](https://doi.org/10.1145/3729237), [Document](https://dx.doi.org/10.1145/3729237) Cited by: Table 2.

[^16]: Hoyath ML4LM — PyTorch — what not to do in PyTorch models for better performance (dynamo). Note: [https://hoyath.medium.com/ml4lm-pytorch-what-not-to-do-in-pytorch-models-for-better-performance-dynamo-2e5c675dbec2](https://hoyath.medium.com/ml4lm-pytorch-what-not-to-do-in-pytorch-models-for-better-performance-dynamo-2e5c675dbec2) Accessed: 2026-04-07 Cited by: §1.

[^17]: Y. Huang, T. Lv, L. Cui, Y. Lu, and F. Wei LayoutLMv3: pre-training for document ai with unified text and image masking. In Proceedings of the 30th ACM International Conference on Multimedia, Cited by: Table 2.

[^18]: Hugging Face Hugging face: open-source ai community and tools. Note: [https://huggingface.co/](https://huggingface.co/) Accessed: 2025-09-12 Cited by: §1, §1, §5.

[^19]: P. Huguet Cabot and R. Navigli REBEL: relation extraction by end-to-end language generation. In Findings of the Association for Computational Linguistics: EMNLP 2021, Punta Cana, Dominican Republic, pp. 2370–2381. External Links: [Link](https://aclanthology.org/2021.findings-emnlp.204) Cited by: Table 2.

[^20]: Jaseci Labs Jaseci: the official jaseci code repository. Note: [https://github.com/Jaseci-Labs/jaseci](https://github.com/Jaseci-Labs/jaseci) Cited by: §1.

[^21]: Z. Jia, S. Lin, C. R. Qi, and A. Aiken TASO: optimizing deep learning computation with automatic generation of graph substitutions. In Proceedings of the 27th ACM Symposium on Operating Systems Principles (SOSP), pp. 47–62. Cited by: §6.

[^22]: C. Lattner et al. MLIR: a compiler infrastructure for the end of moore's law. arXiv preprint arXiv:2002.11054. Cited by: §6.

[^23]: M. Lewis, Y. Liu, N. Goyal, M. Ghazvininejad, A. Mohamed, O. Levy, V. Stoyanov, and L. Zettlemoyer BART: denoising sequence-to-sequence pre-training for natural language generation, translation, and comprehension. CoRR abs/1910.13461. External Links: [Link](http://arxiv.org/abs/1910.13461), 1910.13461 Cited by: Table 2, Table 2.

[^24]: S. Liu, Z. Zeng, T. Ren, F. Li, H. Zhang, J. Yang, C. Li, J. Yang, H. Su, J. Zhu, and L. Zhang Grounding dino: marrying dino with grounded pre-training for open-set object detection. External Links: 2303.05499 Cited by: Table 2, Table 2.

[^25]: R. Luo, L. Sun, Y. Xia, T. Qin, S. Zhang, H. Poon, and T. Liu BioGPT: generative pre-trained transformer for biomedical text generation and mining. Briefings in Bioinformatics 23 (6). Note: bbac409 External Links: ISSN 1477-4054, [Document](https://dx.doi.org/10.1093/bib/bbac409), [Link](https://doi.org/10.1093/bib/bbac409), https://academic.oup.com/bib/article-pdf/23/6/bbac409/47144271/bbac409.pdf Cited by: Table 2.

[^26]: J. Ma, X. Li, Z. Wang, X. Zhang, S. Yan, Y. Chen, Y. Zhang, M. Jin, L. Jiang, Y. (. Liang, C. Yang, and D. Lin A holistic functionalization approach to optimizing imperative tensor programs in deep learning. In Proceedings of the 61st ACM/IEEE Design Automation Conference, DAC '24, New York, NY, USA. External Links: ISBN 9798400706011, [Link](https://doi.org/10.1145/3649329.3658483), [Document](https://dx.doi.org/10.1145/3649329.3658483) Cited by: Table 3, §6.

[^27]: J. Mars, Y. Kang, R. Daynauth, B. Li, A. Mahendra, K. Flautner, and L. Tang The jaseci programming paradigm and runtime stack: building scale-out production applications easy and fast. IEEE Computer Architecture Letters 22 (2), pp. 101–104. External Links: [Document](https://dx.doi.org/10.1109/LCA.2023.3274038) Cited by: §1, §4.1, §5.

[^28]: J. Mars Extending data spatial semantics for scale agnostic programming. External Links: 2504.03109, [Link](https://arxiv.org/abs/2504.03109) Cited by: §1, §4.1, §5.

[^29]: Meta AI Facebook/blenderbot-400m-distill. Note: [https://huggingface.co/facebook/blenderbot-400M-distill](https://huggingface.co/facebook/blenderbot-400M-distill) Cited by: Table 2.

[^30]: Microsoft ONNX runtime: high performance inference engine. External Links: [Link](https://onnxruntime.ai/) Cited by: §6.

[^31]: Microsoft Microsoft phi-4-mini-instruct. Note: [https://huggingface.co/microsoft/Phi-4-mini-instruct](https://huggingface.co/microsoft/Phi-4-mini-instruct) Cited by: §2, Table 2.

[^32]: D. Moldovan, J. Decker, F. Wang, A. Johnson, B. Lee, Z. Nado, D. Sculley, T. Rompf, and A. B. Wiltschko AutoGraph: imperative-style coding with graph-based performance. In SysML, Cited by: Table 3, §6.

[^33]: A. Paszke, S. Gross, F. Massa, A. Lerer, J. Bradbury, G. Chanan, T. Killeen, Z. Lin, N. Gimelshein, L. Antiga, A. Desmaison, A. Köpf, E. Yang, Z. DeVito, M. Raison, A. Tejani, S. Chilamkurthy, B. Steiner, L. Fang, J. Bai, and S. Chintala PyTorch: an imperative style, high-performance deep learning library. In Proceedings of the 33rd International Conference on Neural Information Processing Systems, Cited by: §1, §1, §6.

[^34]: PyTorch Contributors \[Dynamo\] support logging via reorderable\_logging\_functions. issue #132635, pytorch/pytorch. Note: [https://github.com/pytorch/pytorch/issues/132635](https://github.com/pytorch/pytorch/issues/132635) Accessed: 2026-06-11 Cited by: §3.

[^35]: PyTorch Contributors Common graph breaks — pytorch documentation. Note: [https://docs.pytorch.org/docs/stable/compile/programming/_model.common/_graph/_breaks.html](https://docs.pytorch.org/docs/stable/compile/programming_model.common_graph_breaks.html) Accessed: 2026-06-11 Cited by: §3.

[^36]: PyTorch Contributors Frequently asked questions — PyTorch documentation. Note: [https://docs.pytorch.org/docs/stable/torch.compiler/_faq.html](https://docs.pytorch.org/docs/stable/torch.compiler_faq.html) Accessed: 2026-04-07 Cited by: §1.

[^37]: PyTorch Contributors Introduction to torch.compile — PyTorch tutorials. Note: [https://docs.pytorch.org/tutorials/intermediate/torch/_compile/_tutorial.html](https://docs.pytorch.org/tutorials/intermediate/torch_compile_tutorial.html) Accessed: 2026-04-07 Cited by: §1.

[^38]: PyTorch Contributors Torch compile troubleshooting — pytorch documentation. Note: [https://docs.pytorch.org/docs/stable/torch.compiler/_troubleshooting.html](https://docs.pytorch.org/docs/stable/torch.compiler_troubleshooting.html) Accessed: 2025-09-08 Cited by: §2, §2.

[^39]: PyTorch Contributors Use fullgraph=True to identify and eliminate graph breaks — PyTorch documentation. Note: PyTorch DocumentationAccessed: 2026-06-11 External Links: [Link](https://docs.pytorch.org/docs/stable/compile/programming_model.fullgraph_true.html) Cited by: §5.6.

[^40]: PyTorch Contributors Control flow - cond — pytorch documentation. Note: [https://docs.pytorch.org/docs/2.12/higher/_order/_ops/cond.html](https://docs.pytorch.org/docs/2.12/higher_order_ops/cond.html) Accessed: 2026-08-10 Cited by: §4.3.2.

[^41]: PyTorch Contributors Torch/\_higher\_order\_ops/cond.py, pytorch/pytorch. Note: [https://github.com/pytorch/pytorch/blob/main/torch//_higher/_order/_ops/cond.py](https://github.com/pytorch/pytorch/blob/main/torch/_higher_order_ops/cond.py) Accessed: 2026-08-10 Cited by: §4.3.2.

[^42]: (2021) PyTorch profiler: a performance debugging and analysis tool for pytorch. Note: [https://pytorch.org/docs/stable/profiler.html](https://pytorch.org/docs/stable/profiler.html) accessed: 2025-09-12 Cited by: §5.

[^43]: PyTorch Team torch.jit.trace — pytorch documentation. Note: [https://docs.pytorch.org/docs/stable/generated/torch.jit.trace.html](https://docs.pytorch.org/docs/stable/generated/torch.jit.trace.html) Accessed: 2025-09-08 Cited by: §6.

[^44]: PyTorch-TorchScript Team torch.jit.script — pytorch documentation. Note: [https://docs.pytorch.org/docs/stable/generated/torch.jit.script.html](https://docs.pytorch.org/docs/stable/generated/torch.jit.script.html) Accessed: 2025-09-08 Cited by: §6.

[^45]: A. Radford, J. W. Kim, T. Xu, G. Brockman, C. McLeavey, and I. Sutskever Robust speech recognition via large-scale weak supervision. arXiv. External Links: [Document](https://dx.doi.org/10.48550/ARXIV.2212.04356), [Link](https://arxiv.org/abs/2212.04356) Cited by: Table 2, Table 2, Table 2.

[^46]: C. Raffel, N. Shazeer, A. Roberts, K. Lee, S. Narang, M. Matena, Y. Zhou, W. Li, and P. J. Liu Exploring the limits of transfer learning with a unified text-to-text transformer. Journal of Machine Learning Research 21 (140), pp. 1–67. External Links: [Link](http://jmlr.org/papers/v21/20-074.html) Cited by: Table 2, Table 2, Table 2.

[^47]: C. Rand Maximizing AI/ML model performance with PyTorch compilation. Note: [https://towardsdatascience.com/maximizing-ai-ml-model-performance-with-pytorch-compilation/](https://towardsdatascience.com/maximizing-ai-ml-model-performance-with-pytorch-compilation/) Accessed: 2026-04-07 Cited by: §1.

[^48]: J. K. Reed, Z. DeVito, H. He, A. Ussery, and J. Ansel Torch.fx: practical program capture and transformation for deep learning in python. External Links: 2112.08429, [Link](https://arxiv.org/abs/2112.08429) Cited by: §1.

[^49]: J. Ross, B. Belgodere, V. Chenthamarakshan, I. Padhi, Y. Mroueh, and P. Das Large-scale chemical language representations capture molecular structure and properties. Nature Machine Intelligence 4 (12), pp. 1256–1264. External Links: [Document](https://dx.doi.org/10.1038/s42256-022-00580-7) Cited by: Table 2.

[^50]: N. Rotem et al. Glow: graph lowering compiler techniques for neural networks. arXiv preprint arXiv:1805.00907. Cited by: §6.

[^51]: SGLang Project Piecewise CUDA graph. Note: SGLang DocumentationAccessed: 2026-06-11 External Links: [Link](https://docs.sglang.io/advanced_features/piecewise_cuda_graph.html) Cited by: §5.6.

[^52]: SGLang Project Server arguments. Note: SGLang DocumentationAccessed: 2026-06-09 External Links: [Link](https://sgl-project.github.io/advanced_features/server_arguments.html) Cited by: §1.

[^53]: J. Tiedemann and S. Thottingal OPUS-MT – building open translation services for the world. In Proceedings of the 22nd Annual Conference of the European Association for Machine Translation, Lisboa, Portugal. Cited by: Table 2.

[^54]: vLLM Project How to debug the vLLM–torch.compile integration. Note: vLLM DocumentationAccessed: 2026-06-11 External Links: [Link](https://docs.vllm.ai/en/stable/design/debug_vllm_compile/) Cited by: §1, §5.6.

[^55]: vLLM Project torch.compile integration. Note: vLLM DocumentationAccessed: 2026-06-09 External Links: [Link](https://docs.vllm.ai/en/latest/design/torch_compile/) Cited by: §1.

[^56]: vLLM Project Transformers backend integration in vLLM. Note: vLLM DocumentationAccessed: 2026-06-11 External Links: [Link](https://docs.vllm.ai/en/latest/models/supported_models/) Cited by: §5.6.

[^57]: Y. Wu, K. Chen, T. Zhang, Y. Hui, M. Nezhurina, T. Berg-Kirkpatrick, and S. Dubnov Large-scale contrastive language-audio pretraining with feature fusion and keyword-to-caption augmentation. arXiv. External Links: [Document](https://dx.doi.org/10.48550/ARXIV.2211.06687), [Link](https://arxiv.org/abs/2211.06687) Cited by: Table 2.

[^58]: B. Xiao, H. Wu, W. Xu, X. Dai, H. Hu, Y. Lu, M. Zeng, C. Liu, and L. Yuan Florence-2: advancing a unified representation for a variety of vision tasks. arXiv preprint arXiv:2311.06242. Cited by: Table 2.

[^59]: C. Zhang, R. Dong, H. Wang, R. Zhong, J. Chen, and J. Zhai MAGPY: compiling eager mode DNN programs by monitoring execution states. In 2024 USENIX Annual Technical Conference (USENIX ATC 24), Santa Clara, CA, pp. 683–698. External Links: ISBN 978-1-939133-41-0, [Link](https://www.usenix.org/conference/atc24/presentation/zhang-chen) Cited by: Table 3, §6.

[^60]: D. Zhang, J. Li, Z. Zeng, and F. Wang Jasper and stella: distillation of sota embedding models. External Links: 2412.19048, [Link](https://arxiv.org/abs/2412.19048) Cited by: Table 2.

[^61]: B. Zheng, C. H. Yu, J. Wang, Y. Ding, Y. Liu, Y. Wang, and G. Pekhimenko Grape: practical and efficient graphed execution for dynamic deep neural networks on gpus. In Proceedings of the 56th Annual IEEE/ACM International Symposium on Microarchitecture, MICRO '23, New York, NY, USA, pp. 1364–1380. External Links: ISBN 9798400703294, [Link](https://doi.org/10.1145/3613424.3614248), [Document](https://dx.doi.org/10.1145/3613424.3614248) Cited by: §1.
