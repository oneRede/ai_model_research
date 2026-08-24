---
title: Sentence Transformers 中的多向量（晚期交互）嵌入模型
sourceTitle: "Multi-Vector (Late Interaction) Embedding Models with Sentence Transformers"
sourceUrl: "https://huggingface.co/blog/multi-vector-encoder"
sourceAuthor: "Update on GitHub"
sourcePublishedAt: "2026-08-18T00:00:00+00:00"
sourceFigureCount: 9
coverImage: "imgs/img-009-st-hf-lighton-thumbnail.png"
translator: AI
translatedAt: 2026-08-24
pipelineRunId: "20260824-multi-vector-encoder"
pipelineSource: "translate/20260824-multi-vector-encoder/works-ready/multi-vector-encoder-translation.md"
---

# Sentence Transformers 中的多向量（晚期交互）嵌入模型

[Sentence Transformers](https://sbert.net/) 是一个用于使用和训练嵌入及重排器模型的 Python 库，适用于检索增强生成、语义搜索等应用场景。在 v6.0 更新中，它新增了第四种模型类型：`MultiVectorEncoder`，用于 ColBERT 风格的晚期交互检索。任何 [PyLate](https://github.com/lightonai/pylate) 检查点和 [Stanford-NLP ColBERT](https://github.com/stanford-futuredata/ColBERT) 检查点都可以直接加载，[colpali-engine](https://github.com/illuin-tech/colpali) 的视觉文档检索模型也可以使用，而且通过与密集、稀疏和重排器模型相同的熟悉 API。

传统的嵌入模型将整个文本压缩为单个向量，而多向量模型为**每个 token 保留一个向量**，并使用 MaxSim 算子对查询和文档进行评分。这种方式保留了 token 级别的匹配信息，而单向量模型必须将这些信息平均化，因此通常能实现更强的检索能力，代价是索引体积更大。这也是视觉文档检索的当前最佳方案，可以直接用文本查询匹配页面图像，无需 OCR 步骤。

在本文中，我们将展示如何使用这些模型：加载各种检查点格式、编码和评分、将它们集成到搜索系统、在页面图像上运行，以及控制索引成本。以下所有内容只需 `pip install -U sentence-transformers` 即可运行。

## 什么是多向量模型？

密集嵌入模型读取文本并返回单个固定大小的向量。模型注意到的所有信息都必须压缩到 384、768 或 1024 个数字中，相似度计算就是两个这样的摘要向量之间的一次点积。这种方式效果显著，但其压缩是有损的，且损失方式很特殊：罕见实体、精确标识符或长文本中的某个关键子句，都必须在同一个向量中争夺空间。同时包含多个条件的查询也会遇到同样的问题。例如"带木腿和圆形靠垫的绿色沙发"，单个向量必须将所有四个条件混合到一个点中，因此腿部不匹配的绿色沙发最终会与你真正想要的那个靠得很近。

多向量模型（也称为晚期交互模型或 ColBERT 风格模型，源自 [ColBERT 论文](https://arxiv.org/abs/2004.12832)）跳过了这种压缩。它运行相同的 transformer，但不是将 token 嵌入池化为一个向量，而是将每个 token 嵌入投影到较小的维度（经典值为 128）并保留所有 token。一个 9-token 的文档变成一个 9x128 的矩阵，而不是 1x128 的向量。

查询和文档的交互推迟到评分时进行，这就是"晚期交互"名称的由来。交叉编码器的交互是早期的：两个文本一起通过模型，这很准确但无法预计算，因为每个文档都必须为每个新查询重新编码。双编码器，也就是上面的密集嵌入模型，几乎不进行交互（只有两个完成的摘要之间的一次点积），这正是让你可以对集合编码一次并快速查询的原因。晚期交互介于两者之间：文档仍然独立编码并可以离线索引，但评分会比较每个查询 token 与每个文档 token，这为两者提供了更多的交互空间。

![密集嵌入与多向量晚期交互对比：密集模型将每个文本编码为一个向量并使用余弦相似度评分，而多向量模型为每个 token 保留一个向量，并使用 MaxSim 对每个查询 token 与每个文档 token 进行评分](imgs/img-001-df44d28a7999df3e799eb18f993dfc3a958f7c0426513909.gif)

### MaxSim 算子

评分使用 MaxSim：对于每个查询 token，取其与任何文档 token 的最高相似度，然后将这些最大值在整个查询上求和。

因为 token 嵌入是 L2 归一化的，每个点积都是 `[-1, 1]` 范围内的余弦相似度，所以整个和落在 `[-num_query_tokens, num_query_tokens]` 范围内。

你可以将这个算子理解为软对齐：每个查询 token 指向最能解释它的那个文档 token，分数表示文档对查询的整体支持程度。

这种对齐不必是词汇级别的，因为 token 嵌入是上下文化的。用 [`lightonai/mLateOn`](https://huggingface.co/lightonai/mLateOn) 对"Where do penguins live?"和"Penguins inhabit Antarctica."进行编码，查询 token `live` 在 `inhabit` 上找到最佳匹配，相似度为 0.94，而这两个词没有共同的字符！这是词汇检索无法做到的，BM25 及其同类需要词项本身，因此同义词和改述会被遗漏。当然，密集嵌入模型也能弥合这一差距。晚期交互的额外优势在于，它在做到这一点的同时不会放弃另一个方向：当精确匹配才是关键（产品代码、姓氏、函数名）时，MaxSim 仍然有那个独立的 token，而单向量模型必须将它与其他所有内容平均化。这也不是一对一的，因为多个查询 token 经常会落在同一个文档 token 上。

### 你获得了什么，以及代价是什么

检索质量得到提升，特别是在以下场景：文档的某个特定部分才是相关的、像上面沙发那样每个条件都需要找到自己证据的多条件查询，以及密集模型的压缩针对不同分布调优的域外数据。这种压缩是从训练查询中学习的，因此模型学会保留它们需要的内容并丢弃其他所有内容，而这可能恰好包括你的生产查询所关注的内容。这种效应随文档长度增长，因为更多文本必须压缩到相同的固定向量中。

代价是索引大小。每个 token 一个向量而不是每个文档一个向量，意味着向量数量大幅增加，较小的维度只能部分抵消这一点。用 [`lightonai/LateOn`](https://huggingface.co/lightonai/LateOn) 对 4,874 个 Natural Questions 段落进行编码产生了 608,414 个 token 向量，平均每个段落 124.8 个：

| 表示方式 | 向量数 | 维度 | float32 大小 |
| --- | --- | --- | --- |
| 密集，[`all-MiniLM-L6-v2`](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) | 4,874 | 384 | 7.5 MB |
| 密集，[`gte-modernbert-base`](https://huggingface.co/Alibaba-NLP/gte-modernbert-base) | 4,874 | 768 | 15.0 MB |
| 多向量，`LateOn` | 608,414 | 128 | 311.5 MB |

这大约是 MiniLM 索引存储的 42 倍，或每个段落 62 KiB。但是，索引通常会被压缩，例如相同的 608,414 个向量作为 [fast-plaid](https://huggingface.co/blog/multi-vector-encoder#indexing) 索引只需 92 MB，因为 PLAID 为每个向量存储质心 id 加量化残差，而不是向量本身。作为参考，像 [Qwen3-Embedding-8B](https://huggingface.co/Qwen/Qwen3-Embedding-8B) 这样的 4096 维密集模型对于这 4,874 个段落需要约 80 MB，因此压缩后的多向量索引与人们已经在运行的密集索引处于相同量级。[Token 池化](https://huggingface.co/blog/multi-vector-encoder#token-pooling) 在所有这些之前就削减了向量数量，而[检索与重排](https://huggingface.co/blog/multi-vector-encoder#retrieve-and-rerank)则完全避免了构建索引。

[PyLate](https://github.com/lightonai/pylate) 在本文中反复出现，简单介绍一下：Sentence Transformers 处理密集和稀疏模型，但不处理晚期交互，因此 [LightOn](https://huggingface.co/lightonai) 在其之上构建了 PyLate 来填补这一空白，添加了这些模型所需的训练、推理和检索功能。你将在下面加载的许多模型都是用它训练的，LightOn 还围绕它构建了一个生态系统，包括 [fast-plaid](https://github.com/lightonai/fast-plaid)，这是在[索引化](https://huggingface.co/blog/multi-vector-encoder#indexing)中出现的晚期交互索引。在 v6.0 中，这些功能已经集成到 Sentence Transformers 本身。

了解了这种权衡，让我们开始运行一个模型。

## 安装

多向量模型适用于常规安装：

```bash
pip install -U sentence-transformers
```

对于 ColPali 风格的视觉文档检索，你还需要图像依赖（所有额外选项见[安装指南](https://sbert.net/docs/installation.html)，多模态支持的一般说明见[多模态嵌入与重排器模型](https://huggingface.co/blog/multimodal-sentence-transformers)）：

```bash
pip install -U "sentence-transformers[image]"
```

> Sentence Transformers v6.0 需要 `transformers` v5.x、`torch` 2.2+ 和 `huggingface-hub` v1.x。如果你固定了这些版本中的任何一个较低版本，请先规划升级。完整的破坏性变更列表见[迁移指南](https://sbert.net/docs/migration_guide.html)。

## 加载模型

加载多向量模型的方式与加载其他 Sentence Transformers 模型完全相同：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/LateOn")
```

要找到可用的模型，在 Hub 上查找 [`multi-vector` 和 `sentence-transformers` 标签](https://huggingface.co/models?library=sentence-transformers&other=multi-vector)。任何带有这些标签的模型都可以用上面的代码加载，无论它最初是 PyLate 检查点、Stanford-NLP ColBERT 检查点，还是用于视觉文档检索的 ColPali 家族模型。我们正在梳理整个生态系统，为每个可用的模型添加该标签，因此列表会持续增长。

在底层，`MultiVectorEncoder` 读取这些检查点多年来发布的各种格式，因此即使标签尚未添加，PyLate 和 Stanford-NLP 检查点也可以直接加载：

```python
from sentence_transformers import MultiVectorEncoder

# 原生 Sentence Transformers 检查点。PyLate 基于相同的模式构建，
# 因此任何 PyLate 检查点都可以相同的方式加载
model = MultiVectorEncoder("lightonai/LateOn")
model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-17m")
model = MultiVectorEncoder("LiquidAI/LFM2.5-ColBERT-350M", trust_remote_code=True)

# 任何 Stanford-NLP ColBERT 检查点，通过 `HF_ColBERT` 架构标记检测。
# 内联投影权重和配方来自 `artifact.metadata`
model = MultiVectorEncoder("colbert-ir/colbertv2.0")
model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1")

# 裸 transformer：会附加一个新的随机投影，因此需要训练
model = MultiVectorEncoder("answerdotai/ModernBERT-base")
```

视觉文档检索模型是个例外。ColPali 家族检查点以 colpali-engine 自己的格式发布，其中不包含 Sentence Transformers 可以使用的信息，因此每个模型在加载前都需要在其仓库中添加一个小配置。大部分工作已经完成并等待合并。当前状态和如何加载它们见[支持的模型](https://huggingface.co/blog/multi-vector-encoder#supported-models)。

### 检查检查点的配置

多向量模型携带一些因检查点而异的配方设置：查询和文档的标记前缀、长度上限、查询是否用 `[MASK]` token 填充，以及文档评分时跳过哪些 token。所有这些都在模块配置中，因此 `print(model)` 会准确显示你加载了什么。这是原始的 ColBERTv2 检查点，它将每个查询填充到恰好 32 个 token，并在 180 个 token 处截断文档：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("colbert-ir/colbertv2.0")
print(model)
"""
MultiVectorEncoder(
  (0): Transformer({..., 'document_length': 180,
                    'query_expansion': {'strategy': 'fixed', 'attend': False, 'token': None, 'length': 32}})
  (1): Dense({'in_features': 768, 'out_features': 128, 'bias': False, ...})
  (2): MultiVectorMask({'skiplist_words': ['!', '"', '#', ...], 'skiplist_tasks': ['document'], ...})
  (3): Normalize({...})
)
"""
print(model.prompts)
# {'query': '[unused0] ', 'document': '[unused1] '}
```

这是经典的 ColBERT 流程：`Transformer` 生成上下文化的 token 嵌入，token 级别的 `Dense` 将每个嵌入投影到 128 维，`MultiVectorMask` 决定评分时计入哪些 token，以及 token 级别的 `Normalize`。其他检查点会填入不同的值。`lightonai/GTE-ModernColBERT-v1` 使用相同的四个模块，但使用 `[Q] ` 和 `[D] ` 前缀，无查询扩展，上限分别为 48 和 300。

你很少需要修改这些，因为每个发布的检查点都配置了自己的设置。当你从裸主干构建模型时这才重要，这在[创建自定义模型](https://sbert.net/docs/multi_vector_encoder/usage/custom_models.html)中有介绍。

不过有一个值得根据你自己的数据检查。`document_length` 会截断，因此超出它的任何内容都不会进入索引。例如，一个 662-token 的段落通过 LateOn 的 300 上限后会返回 273 个向量，段落的其余部分被直接丢弃。这些检查点大多是在短段落上训练的，因此如果你的块比上限长，可以在单次调用中提高上限：`encode_document(..., processing_kwargs={"text": {"max_length": 512}})`，但要记住你是在模型训练长度之外运行它，并且索引大致按比例增长。多向量模型往往能很好地容忍这一点。在 [MLDR](https://huggingface.co/datasets/Shitao/MLDR)（长文档检索基准测试）上，上述两个模型的多语言版本清楚地显示了差距：[mLateOn 得分 77.92，而 mDenseOn 为 51.59](https://huggingface.co/blog/lightonai/mdenseon-mlateon#long-document-retrieval-mldr)。

## 编码查询和文档

多向量模型是非对称的：查询和文档使用不同的前缀、不同的长度上限和不同的评分掩码。与许多可互换的密集模型不同，[`encode_query()`](https://sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_query) 和 [`encode_document()`](https://sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_document) 是获得正确嵌入所必需的：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/mLateOn")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital and largest city of Germany, by both area and population.",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

print(query_embeddings[0].shape)
# (10, 128)
print(document_embeddings[0].shape, document_embeddings[1].shape)
# (10, 128) (19, 128)
```

注意你得到的返回：一个二维张量的*列表*，每个输入一个，每个形状为 `(num_tokens, embedding_dim)`。与密集嵌入不同，你不能将它们堆叠成一个矩形张量，因为每个输入都有自己的 token 数量。第二个文档比第一个长，所以它返回的是一个更高的矩阵。

每次调用都会为你应用模型自己的配方。`encode_query` 在前面添加查询标记，如果检查点要求则将查询扩展到固定长度，并在查询长度处截断。`encode_document` 在前面添加文档标记，在文档长度处截断，并从评分掩码中删除任何跳过列表中的 token（对于大多数检查点是标点符号）。

常用的 `encode()` 参数仍然适用，因此 `batch_size`、`show_progress_bar`、`convert_to_numpy`、`device` 和多进程池的工作方式与你预期的一样：

```python
document_embeddings = model.encode_document(
    documents,
    batch_size=64,
    show_progress_bar=True,
)
```

## 使用 MaxSim 评分

[`model.similarity()`](https://sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity) 计算完整的全对 MaxSim 矩阵：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/LateOn")

query_embeddings = model.encode_query(["Which planet is known as the Red Planet?"])
document_embeddings = model.encode_document([
    "Venus is often called Earth's twin because of its similar size and proximity.",
    "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
    "Jupiter, the largest planet in our solar system, has a prominent red spot.",
    "Saturn, famous for its rings, is sometimes mistaken for the Red Planet.",
])

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[10.7942, 11.1104, 10.9743, 11.0811]])
```

火星获胜，正如它应该的那样。注意其他候选者有多接近：土星也包含字面短语"the Red Planet"，木星是一个有红斑的行星，因此 token 级别的算子在这三者中都有很多可以捕捉的内容。重要的是排序。

分数经常如此接近，正如 [GLInt](https://huggingface.co/blog/chungimungi/glint#1-mining-in-maxsim-space) 通过测量整个候选池的分布所展示的。MaxSim 对每个查询 token 取*最大值*，因此文档通常会给每个查询 token 一些不错的最佳匹配，分数从一个底线开始。上下文化的 token 嵌入也是各向异性的，聚集在一个狭窄的锥体中而不是分散开来，因此即使是任意的 token 对也往往得分很高。

还有 [`model.similarity_pairwise()`](https://sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity_pairwise)，用于当你已经有匹配的对，只想要对分数而不是完整的相似度矩阵时：

```python
scores = model.similarity_pairwise(query_embeddings, document_embeddings[:1])
print(scores)
# tensor([10.7942])
```

### 分数量级和 MeanMaxSim

MaxSim 对查询 token 求和，因此其量级随查询 token 数量而扩展，这意味着你无法跨具有不同查询配方的模型比较分数。LateOn 将上面的红色星球查询编码为 12 个 token。在 ColBERTv2 上运行相同的查询和相同的文档，它将每个查询填充和截断为恰好 32 个 token，分数会落在完全不同的范围内：

```python
model = MultiVectorEncoder("colbert-ir/colbertv2.0")
# ... 相同的 encode_query / encode_document / similarity 调用 ...
print(scores)
# tensor([[12.7970, 27.1945, 23.8495, 24.5656]])
```

在单个模型内，排序就是你所需要的，但如果你想要有界范围内的分数，可以将模型的相似度函数切换到 MeanMaxSim，它除以查询 token 数量。回到 LateOn：

```python
model = MultiVectorEncoder("lightonai/LateOn", similarity_fn_name="meanmaxsim")
# 或者在已加载的模型上：model.similarity_fn_name = "meanmaxsim"

print(model.similarity(query_embeddings, document_embeddings))
# tensor([[0.8995, 0.9259, 0.9145, 0.9234]])
```

现在每个分数都是 `[-1, 1]` 范围内的平均余弦相似度，尽管实际上你只会看到 `[0, 1]`。

## 语义搜索

如果你的语料库很小，对所有内容进行穷举 MaxSim 是最简单的可行方案。对语料库编码一次，然后对每个查询对所有内容评分：

```python
import time

from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
# 几个问题共享一个答案段落，因此删除重复项但保持顺序
corpus = list(dict.fromkeys(dataset["answer"]))  # 5,000 行 -> 4,874 个段落

model = MultiVectorEncoder("lightonai/LateOn")
corpus_embeddings = model.encode_document(corpus, show_progress_bar=True)

query = "when did richmond last play in a preliminary final"
start = time.perf_counter()
query_embeddings = model.encode_query([query])
scores = model.similarity(query_embeddings, corpus_embeddings)[0]  # 98ms
top_scores, top_indices = scores.topk(3)
print(f"Search took {(time.perf_counter() - start) * 1000:.1f}ms")

for score, index in zip(top_scores.tolist(), top_indices.tolist()):
    print(f"{score:.4f}  {corpus[index][:100]}")
"""
Search took 122.7ms
11.9192  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieved
11.7591  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contest
11.6710  Battle of Appomattox Court House The Battle of Appomattox Court House (Virginia, U.S.), fou
"""
```

这 4,874 个段落在 RTX 3090 上编码耗时 20 秒，每次搜索端到端耗时约 120ms，其中大部分时间用于对所有 608,414 个 token 向量进行 MaxSim 评分。这是精确的，但它在总语料库 token 数量上线性扩展，并将每个 token 向量保存在内存中，因此适用于数千个文档而不是数百万个。此脚本的可运行版本是 [semantic\_search.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/applications/semantic_search.py)。

超过这个规模你会想要真正的晚期交互索引，Sentence Transformers 不附带这个。它也不需要：这些索引存储 `encode_document` 产生的任何内容，因此你在这里编码并将 token 嵌入交给为它们构建的工具。[索引化](https://huggingface.co/blog/multi-vector-encoder#indexing)有四个选项的工作代码片段，下面的部分直接介绍如何完全跳过索引。

## 检索与重排

你也可以在不维护晚期交互索引的情况下获得晚期交互质量，方法是将多向量模型用作你的*重排器*。快速的双编码器将大型语料库缩小到少量候选者，然后多向量模型仅对这些候选者重新评分：

```python
from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder, SentenceTransformer
from sentence_transformers.util import semantic_search

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:50000]")
corpus = list(dict.fromkeys(dataset["answer"]))

retriever = SentenceTransformer("jinaai/jina-embeddings-v5-text-nano-retrieval")
reranker = MultiVectorEncoder("perplexity-ai/pplx-embed-v1-late-0.6b", trust_remote_code=True)

# 第一阶段：用快速双编码器索引语料库一次
corpus_embeddings = retriever.encode_document(corpus, convert_to_tensor=True, show_progress_bar=True)

# 检索前 50 个
query = "when did richmond last play in a preliminary final"
hits = semantic_search(retriever.encode_query([query], convert_to_tensor=True), corpus_embeddings, top_k=50)[0]
candidates = [corpus[hit["corpus_id"]] for hit in hits]

# 第二阶段：仅用 MaxSim 对这些候选者重新评分
query_embeddings = reranker.encode_query([query])
document_embeddings = reranker.encode_document(candidates)
scores = reranker.similarity(query_embeddings, document_embeddings)[0]

for index in scores.argsort(descending=True)[:3].tolist():
    print(f"{scores[index].item():.4f}  {candidates[index][:100]}")
```

只有这 50 个候选者被编码为多向量，因此你的索引保持为正常的密集索引，token 向量是临时的。这与交叉编码器在检索与重排堆栈中扮演的角色相同，但多向量模型在每个候选者上的成本要低得多。你在一个批次中编码文档并用矩阵乘法对它们评分，而不是每个查询-文档对一次前向传递。可运行脚本是 [retrieve\_rerank.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/applications/retrieve_rerank.py)，它打印两个阶段的计时。
## 索引

多个向量数据库原生支持多向量的索引和评分：[Qdrant](https://qdrant.tech/documentation/concepts/vectors/) 从 v1.10 开始，[Weaviate](https://docs.weaviate.io/weaviate/tutorials/multi-vector-embeddings) 从 v1.29 开始，[Vespa](https://blog.vespa.ai/announcing-long-context-colbert-in-vespa/) 已经支持多年，[LanceDB](https://docs.lancedb.com/search/multivector-search) 从 v0.15.0 开始，以及 [VectorChord](https://docs.vectorchord.ai/vectorchord/usage/indexing-with-maxsim-operators.html)，它为 Postgres 添加了普通 pgvector 所没有的 MaxSim 算子。[Milvus](https://milvus.io/docs/array-of-structs.md) 在 v2.6.4 中加入了这一行列，采用 array-of-structs 方式，而不是它称为 multi-vector search 的不相关功能。如果你不想运行服务器，LightOn 的 [fast-plaid](https://github.com/lightonai/fast-plaid) 只需 `pip install` 即可使用，直接实现了 PLAID，而 [PyLate](https://github.com/lightonai/pylate) 将其封装在一个更完整的检索栈中。

另外还有几个数据库提供部分支持。[OpenSearch](https://docs.opensearch.org/latest/search-plugins/search-relevance/rerank-by-field-late-interaction/) 和 [Elasticsearch](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/rank-vectors) 可以使用 MaxSim 对候选结果重新评分，但无法基于它进行检索，而且 Elasticsearch 的该字段仍处于技术预览阶段且仅限企业版。[turbopuffer](https://turbopuffer.com/docs/schema) 的晚期交互索引功能目前处于私有测试阶段。

下面的代码片段索引文本，但其中没有任何内容是文本特定的。`encode_document` 返回的 token 向量矩阵列表是相同的，无论文档是一段文字、一张页面图像、一个音频片段，还是一段视频，因此 [视觉文档检索](https://huggingface.co/blog/multi-vector-encoder#visual-document-retrieval) 中的 ColPali 风格模型可以直接用于这些方案中的任何一个。只是每个文档的向量数量更多，这正是 [Token 池化](https://huggingface.co/blog/multi-vector-encoder#token-pooling) 值得更早考虑的原因。

fast-plaid、Qdrant、Weaviate 和 Vespa 都能直接接受 `encode_document` 返回的内容，因此代码除了客户端库之外都是相同的。这里是每个库的可运行代码片段，运行在 [语义搜索](https://huggingface.co/blog/multi-vector-encoder#semantic-search) 示例中的 4,874 个段落和 608,414 个 token 向量上。每个片段都包含它在一台机器上（RTX 3090、i7-13700K）产生的摄入和查询时间，除了代码中显示的内容外没有进行任何调优，以便让你了解工作的规模。所有四个数据库的查询速度都快于该部分中 `model.similarity` 所需的 98ms，而且其中三个在 CPU 上运行，因为这里只有 fast-plaid 使用了 GPU。

这四个数据库都返回了与本文前面详尽 PyTorch MaxSim 相同的三个段落，顺序也相同，而且这三个数据库的分数精确到小数点后四位！这是因为它们的代码片段对每个文档都进行了评分，在这个规模下是可行的，并且消除了近似作为变量的影响。fast-plaid 设计上就是近似的，因此它的分数略有不同。每个方案下的说明会指出当你切换到近似索引时会有什么变化，这是排名开始出现偏差的地方。

**fast-plaid**

[fast-plaid](https://github.com/lightonai/fast-plaid) 是 LightOn 用 Rust 实现的 PLAID，这是 ColBERT 最初构建时所依赖的索引。无需启动服务器，它可以直接读取 `encode_document` 返回的张量，无需任何转换。

```python
# pip install sentence-transformers datasets fast-plaid
from datasets import load_dataset
from fast_plaid import search
from sentence_transformers import MultiVectorEncoder

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
corpus = list(dict.fromkeys(dataset["answer"]))
model = MultiVectorEncoder("lightonai/LateOn")
query = "when did richmond last play in a preliminary final"

document_embeddings = model.encode_document(corpus, batch_size=32)
query_embedding = model.encode_query(query)

fast_plaid = search.FastPlaid(index="natural-questions", device="cuda")

# 4,874 个文档（608,414 个 token 向量）在 5 秒内完成索引
fast_plaid.create(documents_embeddings=document_embeddings)

results = fast_plaid.search(queries_embeddings=query_embedding.unsqueeze(0), top_k=3)  # 11ms

for index, score in results[0]:
    print(f"{score:.4f}  {corpus[index][:90]}")
"""
11.8828  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieve
11.7676  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contes
11.6758  Battle of Appomattox Court House The Battle of Appomattox Court House (Virginia, U.S.), fo
"""
```

`index` 参数是一个目录，而不仅仅是一个标签，因此索引在构建时就写入磁盘。将新的 `FastPlaid` 指向相同的路径会重新打开它以进行搜索或添加更多文档，而不是每次都从嵌入重建。在这个语料库上，它占用 92 MB，而原始 float32 向量需要 311.5 MB。

这是四个方案中唯一的近似方案，也是本节中唯一一个分数与详尽 MaxSim 不匹配的地方。PLAID 使用质心进行剪枝并存储量化的残差，因此这三个分数与之前计算的 11.9192 / 11.7591 / 11.6710 相比在两个方向上都漂移了几个百分点。这里的排名没有受到影响，这正是 PLAID 所做的权衡：它是为远大于此语料库的规模而设计的，在那种规模下扫描所有内容不是一个选项。

**Qdrant**

[Qdrant](https://qdrant.tech/documentation/concepts/vectors/) 需要一个服务器：`docker run -p 6333:6333 qdrant/qdrant`。客户端也有本地模式（`QdrantClient(":memory:")`），无需服务器，但它是纯 Python 重新实现的，因此用它来尝试而不是计时。

```python
# pip install sentence-transformers datasets qdrant-client
from datasets import load_dataset
from qdrant_client import QdrantClient, models
from sentence_transformers import MultiVectorEncoder

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
corpus = list(dict.fromkeys(dataset["answer"]))
model = MultiVectorEncoder("lightonai/LateOn")
query = "when did richmond last play in a preliminary final"

document_embeddings = model.encode_document(corpus, batch_size=32)
query_embedding = model.encode_query(query)

client = QdrantClient("http://localhost:6333/")
client.create_collection(
    collection_name="natural-questions",
    vectors_config=models.VectorParams(
        size=model.get_embedding_dimension(),
        distance=models.Distance.COSINE,
        multivector_config=models.MultiVectorConfig(
            comparator=models.MultiVectorComparator.MAX_SIM
        ),
        # MaxSim 永远不会遍历 HNSW 图，所以跳过构建
        hnsw_config=models.HnswConfigDiff(m=0),
    ),
)

# 4,874 个文档（608,414 个 token 向量）在 26.3 秒内完成摄入
client.upload_points(
    collection_name="natural-questions",
    points=[
        models.PointStruct(id=idx, vector=embedding, payload={"text": text})
        for idx, (embedding, text) in enumerate(zip(document_embeddings, corpus))
    ],
    batch_size=64,
)

results = client.query_points(
    collection_name="natural-questions",
    query=query_embedding,
    limit=3,
    with_payload=True,
).points  # 18ms

for result in results:
    print(f"{result.score:.4f}  {result.payload['text'][:90]}")
"""
11.9192  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieve
11.7591  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contes
11.6710  Battle of Appomattox Court House The Battle of Appomattox Court House (Virginia, U.S.), fo
"""
```

`MAX_SIM` 是 Qdrant 提供的唯一比较器，而 `hnsw_config=HnswConfigDiff(m=0)` 是他们对晚期交互字段的建议，因为这些向量用于重新评分而不是图遍历。请注意，Qdrant 自己建议将晚期交互保留用于对几百个候选结果进行重排，而不是扫描整个集合，这就是 [检索与重排](https://huggingface.co/blog/multi-vector-encoder#retrieve-and-rerank) 模式。在 4,874 个文档时，完全扫描需要 18ms 且是精确的，但这不能外推。

**Weaviate**

[Weaviate](https://docs.weaviate.io/weaviate/tutorials/multi-vector-embeddings) 也需要服务器：`docker run -p 8080:8080 -p 50051:50051 cr.weaviate.io/semitechnologies/weaviate:1.34.0`。多向量支持需要 1.29 或更高版本，而且嵌入模式在 Windows 上不可用。

```python
# pip install sentence-transformers datasets weaviate-client
import weaviate
from datasets import load_dataset
from sentence_transformers import MultiVectorEncoder
from weaviate.classes.config import Configure, DataType, Property
from weaviate.classes.query import MetadataQuery

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
corpus = list(dict.fromkeys(dataset["answer"]))
model = MultiVectorEncoder("lightonai/LateOn")
query = "when did richmond last play in a preliminary final"

document_embeddings = model.encode_document(corpus, batch_size=32)
query_embedding = model.encode_query(query)

client = weaviate.connect_to_local()
collection = client.collections.create(
    "Documents",
    # self_provided 启用 MaxSim 晚期交互
    vector_config=[Configure.MultiVectors.self_provided(name="colbert")],
    properties=[Property(name="text", data_type=DataType.TEXT)],
)

# 4,874 个文档（608,414 个 token 向量）在 41 秒内完成摄入
with collection.batch.fixed_size(batch_size=64) as batch:
    for text, embedding in zip(corpus, document_embeddings):
        batch.add_object(properties={"text": text}, vector={"colbert": embedding.tolist()})

results = collection.query.near_vector(
    near_vector=query_embedding.tolist(),
    target_vector="colbert",
    limit=3,
    return_metadata=MetadataQuery(distance=True),
)  # 17ms

for result in results.objects:
    # Weaviate 将 MaxSim 分数报告为取反的距离
    print(f"{-result.metadata.distance:.4f}  {result.properties['text'][:90]}")
"""
11.9192  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieve
11.7591  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contes
11.6710  Battle of Appomattox Court House The Battle of Appomattox Court House (Virginia, U.S.), fo
"""

client.close()
```

这里默认值就足够了：Weaviate 的动态 `ef` 对于 top-3 查询解析为 100，而这个排名在大约 32 以上就已经是精确的了。这个边际是嵌入的属性而不是 Weaviate 的属性，因此值得在你自己的模型上确认，而不是假设默认值适用。

Weaviate 还支持 MUVERA 编码，在我们的测试中使摄入速度提高了 3 倍，查询速度提高了 1.8 倍。但在这个规模下，它的准确性损失远远超过速度提升的价值：正确的第三个段落甚至没有出现在其 top 50 中。

**Vespa**

[Vespa](https://docs.vespa.ai/en/tensor-user-guide.html) 也在容器中运行，但 `pyvespa` 会为你启动它，因此没有单独的 `docker run`。

```python
# pip install sentence-transformers datasets pyvespa
from datasets import load_dataset
from sentence_transformers import MultiVectorEncoder
from vespa.deployment import VespaDocker
from vespa.package import (
    ApplicationPackage, Document, Field, FirstPhaseRanking, Function, RankProfile, Schema,
)

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
corpus = list(dict.fromkeys(dataset["answer"]))
model = MultiVectorEncoder("lightonai/LateOn")
query = "when did richmond last play in a preliminary final"

document_embeddings = model.encode_document(corpus, batch_size=32)
query_embedding = model.encode_query(query)

# "dt" 是可变 token 数量上的映射维度，"x" 是密集的 128 维向量
package = ApplicationPackage(
    name="colbert",
    schema=[
        Schema(
            name="doc",
            document=Document(fields=[
                Field(name="text", type="string", indexing=["summary"]),
                Field(name="colbert", type="tensor<float>(dt{}, x[128])", indexing=["attribute"]),
            ]),
            rank_profiles=[
                RankProfile(
                    name="colbert",
                    inputs=[("query(qt)", "tensor<float>(qt{}, x[128])")],
                    functions=[Function(
                        name="max_sim",  # 对每个查询 token 取最佳文档 token，然后求和
                        expression="sum(reduce(sum(query(qt) * attribute(colbert), x), max, dt), qt)",
                    )],
                    first_phase=FirstPhaseRanking(expression="max_sim"),
                )
            ],
        )
    ],
)
app = VespaDocker(port=8080).deploy(application_package=package)  # 约 40 秒启动

# Vespa 将混合张量读取为 {token 索引: 向量}，文档和查询都是如此
def to_tensor(embedding):
    return {str(token): vector for token, vector in enumerate(embedding.tolist())}

# 4,874 个文档（608,414 个 token 向量）在约 80 秒内完成摄入
app.feed_iterable(
    ({"id": str(idx), "fields": {"text": text, "colbert": to_tensor(embedding)}}
     for idx, (text, embedding) in enumerate(zip(corpus, document_embeddings))),
    schema="doc",
)

response = app.query(body={
    "yql": "select text from doc where true",
    "ranking.profile": "colbert",
    "hits": 3,
    "input.query(qt)": to_tensor(query_embedding),
})  # 预热后约 75ms，首次调用约 115ms

for hit in response.hits:
    print(f"{hit['relevance']:.4f}  {hit['fields']['text'][:90]}")
"""
11.9192  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieve
11.7591  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contes
11.6710  Battle of Appomattox Court House The Battle of Appomattox Court House (Virginia, U.S.), fo
"""
```

Vespa 要求最多的前期结构，因为你声明的是一个排名管道而不仅仅是一个索引。作为交换，你可以将 MaxSim 写成一个张量表达式，并准确看到它计算的内容。这个版本将 MaxSim 放在 `first-phase` 上覆盖 `where true`，对所有 4,874 个文档进行评分，这就是为什么输出与详尽 MaxSim 完全匹配的原因。这故意不是 Vespa 在大规模时推荐的做法：他们的 [ColBERT 示例应用](https://github.com/vespa-engine/sample-apps/tree/master/colbert) 存储 int8 二值化向量，并将 MaxSim 移到 `second-phase` 以对更便宜的第一阶段进行重排。

迁移到分阶段设置需要小心：`second-phase` 默认只对最好的 100 个候选结果重新评分，而在这里该窗口使三个正确段落中的两个完全没有被评分。提高 `rerank-count` 以覆盖候选集可以解决这个问题，尽管在这个规模下，分阶段版本仍然比简单扫描所有内容更慢。

## 视觉文档检索

晚期交互是视觉文档检索的最先进技术：将文本查询与页面*图像*进行匹配，包含图表、表格和完整布局，无需 OCR 步骤。这就是 [ColPali](https://arxiv.org/abs/2407.01449) 系列模型所做的，这些检查点通过相同的 API 加载和运行，`revision` 参数固定添加此配置的开放拉取请求（[支持的模型](https://huggingface.co/blog/multi-vector-encoder#visual-document-retrieval-models) 有完整列表）。图像文档可以作为 URL、本地路径或 PIL 图像传递：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("vidore/colqwen2.5-v0.2")

queries = [
    "What is the variable represented on the y-axis of the graph?",
    "Total outlay is maximum in which year?",
]
images = [
    "imgs/img-005-f632b2cf390ed5a5d672510512ac6c15042c2e30ef549da2.jpg",
    "imgs/img-006-3ac1d7487ac1fcba2c831c3c08f5a8a79dc6c1cb035d46ea.jpg",
    "imgs/img-007-02108421283d29cea19602f0b51a6a779dced26c29008010.jpg",
    "imgs/img-008-3372c75b837e648509c1187c27fe79fbd56955b4ba33bc97.jpg",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(images)
print(query_embeddings[0].shape, document_embeddings[0].shape)
# (25, 128) (755, 128)

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[13.8672, 12.3115, 12.1670, 11.0293],
#         [ 7.2012, 14.7207,  6.9414,  6.9746]])
```

每个查询都检索到了自己的页面（对角线），而且第二个查询的分离比第一个清晰得多，因为四个页面中只有一个是关于随时间变化的支出的。

代码没有变化。在底层，处理器处理视觉提示词和图像块，MaxSim 对查询文本 token 与文档图像块进行评分。一个页面包含许多独立的区域，这正是晚期交互在这里自然适配的原因，因为单个向量必须将图表、表格和三个段落平均成一个摘要。但这种保真度需要索引空间。上面的形状对于一个页面是 755 个 token 向量，对于查询是 25 个，而前面 Natural Questions 的段落平均约 125 个，因此 [token 池化](https://huggingface.co/blog/multi-vector-encoder#token-pooling) 在这里比文本更值得更早考虑。

这些是视觉语言模型（VLM），因此请为它们需要的内存做好计划。[支持的模型表](https://huggingface.co/blog/multi-vector-encoder#visual-document-retrieval-models) 从 252M 到 8.8B 参数不等，小端在 CPU 上保持实用，而数十亿级的则不然。

页面图像是常见情况，但它们不是唯一的非文本模态。Sentence Transformers 接受文本、图像、音频和视频，检查点支持其处理器支持的任何一种，`model.modalities` 会报告这些。单个文档也可以组合模态，方法是传递类似 `{"text": ..., "image": ...}` 的字典来代替单独的值。[多模态嵌入和重排器模型](https://huggingface.co/blog/multimodal-sentence-transformers) 更广泛地介绍了 Sentence Transformers 中的多模态模型，而 [使用文档](https://sbert.net/docs/sentence_transformer/usage/usage.html) 列出了每种模态接受的确切输入格式。

## 音频检索

[vidore/colqwen-omni-v0.1](https://huggingface.co/vidore/colqwen-omni-v0.1) 构建在 Qwen2.5-Omni 之上，支持所有四种模态。用它检索录制的对话与检索页面的两个调用相同：

```python
# pip install -U "sentence-transformers[audio,video]"
import torch
from datasets import Audio, load_dataset

from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder(
    "vidore/colqwen-omni-v0.1",
    model_kwargs={"dtype": torch.bfloat16},
)
print(model.modalities)
# ['text', 'image', 'audio', 'video', 'message']

# 20 段录制的对话，平均每段 28 秒
dataset = load_dataset("eustlb/dailytalk-conversations-grouped", split="train[:20]")
dataset = dataset.cast_column("audio", Audio(sampling_rate=16_000))
audio = [row["array"] for row in dataset["audio"]]  # 原始单声道波形，16 kHz 的 float32

query_embeddings = model.encode_query(["medicine for car nausea"])
document_embeddings = model.encode_document(audio, batch_size=2)
scores = model.similarity(query_embeddings, document_embeddings)[0]

top_scores, top_indices = scores.topk(3)
for score, index in zip(top_scores.tolist(), top_indices.tolist()):
    print(f"{score:.4f}  {' / '.join(dataset[index]['texts'][:2])}")
"""
50.8902  Excuse me? Do you have anything for a carsickness? / Yes, but you look fine.
46.1028  Excuse me, could you tell me where you have got that music book? / Certainly. Let me see. Oh, it's on that shelf.
46.0514  Jeff, I'm going to the supermarket. Do you want to come with me? / I think the supermarket is closed now.
"""
```

ColQwen-Omni 纯粹在图像-文本对上训练，因此它的音频检索是零样本的：它从未听过训练示例，管道中也没有转录步骤。查询说 `nausea`，而录音说 `carsickness`，它仍然以很大的优势从 20 段对话中挑选出药房对话。

## 视频检索

视频的工作方式相同，但要对帧进行采样，否则会耗尽你的 VRAM。其 [发布博文](https://huggingface.co/blog/manu/colqwen-omni-omnimodal-retrieval) 对此直言不讳，视频"非常占用内存，因此最适合短片段"：

```python
import torch

from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder(
    "vidore/colqwen-omni-v0.1",
    model_kwargs={"dtype": torch.bfloat16},
)

# 稀疏、低分辨率帧：0.5 fps 而不是完整帧率
model[0].processing_kwargs.update(
    {"video": {"max_pixels": 32 * 28 * 28, "do_sample_frames": True, "fps": 0.5}}
)

query_embeddings = model.encode_query(["How to cook Mapo Tofu?"])
document_embeddings = model.encode_document([
    "videos/video-001-e9dc7dc029f8a41c8d4108028f53ca170b1656b6dc4e4ecf.mp4",
    "videos/video-002-26d6ded0a85af2797830ee1a45fb66a812380dffd4559606.mp4",
], batch_size=1)
print(model.similarity(query_embeddings, document_embeddings))
# tensor([[53.3100, 51.0561]])
```

以 1 fps 和全分辨率，同一对视频产生 8,426 和 5,137 个 token 向量，VRAM 峰值为 20.8 GB，而这里是 4,240 和 2,446 个向量，峰值为 12.5 GB，模型本身占用 9.0 GB。无论哪种方式，排名都是相同的。长音频需要相同的处理，发布博文推荐 30 秒的片段，每个大约产生 800 个 token。

## 可解释性

因为 MaxSim 是每个查询 token 最大值的总和，所以排名可以精确分解：文档分数的每一个点都属于一个查询 token 和一个文档 token。这让你能够精确回答"为什么这个排在这里？"，而不是靠猜测。

对于图像文档，`sentence_transformers.multi_vector_encoder.interpretability` 将该分解叠加到页面上，作为标准的 ColPali 热力图，可以在查询上聚合，也可以每个查询 token 一个热力图。针对上面支出页面问"How much was spent on water resources and power?"，这是 `water` token 去的地方：

![将查询 token "water" 的 MaxSim 热力图叠加在 1971 年美国预算支出页面上，最亮的部分在下方图表的 "Water Resources & Power" 条上](imgs/img-002-70dd90ed74fa1a5ba24210eaeaef4cd96f13aa10569e25d5.png)

[heatmap.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/interpretability/heatmap.py) 是可运行版本，包括将文档嵌入与图块网格对齐的掩码步骤。

文本文档没有可叠加的图块网格，但适用相同的分解。[text\_similarity\_map.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/interpretability/text_similarity_map.py) 对语料库进行排名，然后逐 token 归因顶部命中的分数，这里使用前面 Natural Questions 语料库和 32M 参数的 [mxbai-edge-colbert-v0-32m](https://huggingface.co/mixedbread-ai/mxbai-edge-colbert-v0-32m)：

```
Query: when did richmond last play in a preliminary final
Top 3 of 4874 documents by exhaustive MaxSim (191.0ms):
  12.3489  Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieved since 19
  12.1771  2017 AFL Grand Final The 2017 AFL Grand Final was an Australian rules football game contested betwee
  12.0591  2018 UEFA Champions League Final The 2018 UEFA Champions League Final was the final match of the 201

  query token       best document token      sim   share
  when              since                 0.9154    7.4%
  did               had                   0.9675    7.8%
  rich              rich                  0.9764    7.9%
  mond              mond                  0.9856    8.0%
  last              to                    0.9249    7.5%
  play              game                  0.9384    7.6%
  in                the                   0.9732    7.9%
  a                 a                     0.9587    7.8%
  preliminary       preliminary           0.9394    7.6%
  final             final                 0.9654    7.8%
  --------------------------------------------------------
  3 special tokens                        2.8038   22.7%
  MaxSim score                           12.3489  100.0%
```

`rich`、`mond`、`preliminary` 和 `final` 匹配到了它们自己，而 `when` 落在了 `since` 上，`play` 落在了 `game` 上。特殊 token 也值得注意：它们中的三个贡献了 22.7% 的分数，而不携带查询的任何内容。在此表下方，脚本打印段落本身，并在原位突出显示获胜的 token。

## Token 池化

如果索引占用空间让你担心，最有效的调节方式是存储更少的 token 向量。`HierarchicalTokenPooling` 实现了 Clavié、Chaffin 和 Adams 的 [token 池化](https://arxiv.org/abs/2409.14683v1) 技术：它使用余弦距离上的 Ward 链接对每个文档的 token 向量进行聚类，并将每个聚类替换为其均值，保留大约 `1 / pool_factor` 的 token。在一个文档内，许多 token 向量最终彼此接近，因此你丢弃的大部分是冗余而不是信号：

```python
from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

dataset = load_dataset("sentence-transformers/natural-questions", split="train[:5000]")
documents = list(dict.fromkeys(dataset["answer"]))

model = MultiVectorEncoder("lightonai/LateOn")

pooling = HierarchicalTokenPooling(pool_factor=2)
document_embeddings = model.encode_document(documents, token_pooling=pooling)
```

有三个地方可以应用它，取决于你想何时为它付出成本：

```python
# 1. 每次编码调用，如上所示
document_embeddings = model.encode_document(documents, token_pooling=pooling)

# 2. 独立应用，对你已经保存的嵌入（例如 [num_tokens, num_dims] 张量列表）
pooled = pooling.pool(document_embeddings)

# 3. 烘焙到模型中，这样检查点的每个使用者都会得到池化的文档
model.append(HierarchicalTokenPooling(pool_factor=2))
model.save_pretrained("my-pooled-colbert")
```

默认情况下，池化仅应用于文档，因为查询很短，而且是你不能承受扭曲的一侧。在前面的 Natural Questions 语料库上，减少量与 `pool_factor` 密切相关，池化所有 608k 个 token 向量大约需要 6 秒：

| `pool_factor` | Token 向量数 | 减少倍数 | float32 索引 |
| --- | --- | --- | --- |
| 1（关闭） | 608,414 | 1.00x | 311.5 MB |
| 2 | 305,438 | 1.99x | 156.4 MB |
| 3 | 204,407 | 2.98x | 104.7 MB |
| 4 | 153,936 | 3.95x | 78.8 MB |

聚类均值对查询 token 的匹配度不如其成员中的最佳匹配，聚类越粗糙，这种情况就越明显。[原始实验](https://arxiv.org/abs/2409.14683v1) 在 BEIR 上测量了这种成本，发现成本非常小：在 `pool_factor=2` 时平均为未池化检索性能的 100.6%，在 `pool_factor=3` 时为 99.0%。免费将索引减半是一笔好交易，因此 2 是一个合理的起点。但它在你的数据上花费多少是特定于语料库的，因此在确定因子之前，使用 [评估器](https://huggingface.co/blog/multi-vector-encoder#evaluating-a-model) 测量它。可运行的比较是 [token\_pooling.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/compression/token_pooling.py)。

你能推多远 `pool_factor` 也部分取决于模型的属性。LightOn 的 [分层池化正则化](https://huggingface.co/blog/lightonai/lateon-hpool-regularization) 专门为此进行训练，塑造嵌入空间使池化成本更低，并报告在 5 倍压缩时保留 99.4%。使用该正则化器的训练尚未进入 Sentence Transformers，但生成的检查点是普通的 PyLate 模型，因此 [`lightonai/LateOn-hpool-regularized`](https://huggingface.co/lightonai/LateOn-hpool-regularized) 像其他任何模型一样加载和池化。

## 加速推理

多向量模型通过与 Sentence Transformers 其余部分相同的后端机制运行，因此你可以获得 `torch`（默认）、`onnx` 和 `openvino`，以及半精度、Flash Attention 和 `torch.compile`。

在 GPU 上，使用 Flash Attention 的 fp16 是我们测量的最佳配置，吞吐量是 fp32 的 2.44 倍，没有可测量的检索质量损失。Flash Attention 对多向量模型的帮助比大多数模型更多，因为文档只被截断而不会填充到共享长度，因此你的批次具有很大变化的序列长度，取消填充可以利用：

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder(
    "lightonai/GTE-ModernColBERT-v1",
    model_kwargs={"attn_implementation": "flash_attention_2", "dtype": "float16"},
)
```

![GPU 上的多向量后端基准测试](imgs/img-003-f27a6a09d9d421b103ac10f5b15a9ff8e9287a4d8f5bab2e.png)

GPU

![CPU 上的多向量后端基准测试](imgs/img-004-19e1e1c3aebe833d7aab477dea38b7b2391bb1b76858bdc2.png)

CPU

> 使用非注意查询扩展的模型（`attend=False`，涵盖 Stanford-NLP 检查点，如 `colbert-ir/colbertv2.0` 和 `answerdotai/answerai-colbert-small-v1`）在加载时拒绝 Flash Attention。Flash Attention 剥离 `attention_mask=0` 位置，因此 MaxSim 评分的 `[MASK]` 扩展 token 永远不会接收注意力更新。对于这些模型使用 `"sdpa"`。

在 CPU 上，如果架构受支持，OpenVINO 是更好的选择，int8 量化以大约 0.4% 的准确度损失换取进一步的加速。有关完整的基准测试详细信息、导出和量化助手以及选择后端的流程图，请参阅 [加速推理](https://sbert.net/docs/multi_vector_encoder/usage/efficiency.html)。

## 评估模型

`MultiVectorNanoBEIREvaluator` 使用 MaxSim 评分运行 [NanoBEIR](https://huggingface.co/collections/zeta-alpha-ai/nanobeir-66e1a0af21dfd93e620cd9f6) 套件的 13 个小型 BEIR 子集，无需你这边进行数据准备：

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")
evaluator = MultiVectorNanoBEIREvaluator(batch_size=16)
results = evaluator(model)
print(f"{evaluator.primary_metric}: {results[evaluator.primary_metric]:.4f}")
```

这也使检查本文顶部的声明变得容易。[`lightonai/LateOn`](https://huggingface.co/lightonai/LateOn) 和 [`lightonai/DenseOn`](https://huggingface.co/lightonai/DenseOn) 由 LightOn 在相同数据上、使用相同的 ModernBERT 骨干和相同的 149M 参数进行训练，仅在是否为每个 token 保留一个向量还是池化为每个文档一个向量上有所不同。在所有 13 个 NanoBEIR 数据集上运行两者可以隔离这种选择的收益：

| NanoBEIR 数据集 | LateOn（多向量，128d） | DenseOn（密集，768d） |
| --- | --- | --- |
| MSMARCO | **0.7194** | 0.6517 |
| NQ | **0.7810** | 0.7511 |
| HotpotQA | **0.9295** | 0.8802 |
| FEVER | **0.9702** | 0.9612 |
| ClimateFEVER | **0.4887** | 0.4846 |
| DBPedia | **0.6836** | 0.6748 |
| QuoraRetrieval | **0.9795** | 0.9687 |
| Touche2020 | **0.5938** | 0.5673 |
| ArguAna | 0.5562 | **0.5660** |
| NFCorpus | **0.3949** | 0.3851 |
| SciFact | 0.7978 | **0.8057** |
| SCIDOCS | 0.4469 | **0.4484** |
| FiQA2018 | 0.5871 | **0.6491** |
| **均值** | **0.6868** | 0.6764 |

晚期交互在 13 个数据集中的 9 个和均值上获胜，大约领先一个 NDCG 点。它输掉的四个（ArguAna、FiQA2018、SCIDOCS 和 SciFact）代表了你应该预期的权衡形态：在相同模型大小下检索质量的真正提升，以索引占用空间为代价，而不是在每个数据集上都普遍获胜。同一对在完整的 15 个数据集 BEIR 上得分 57.22 对 56.20，差距相当，因此这个边际不是小基准测试的人工产物。

除了 NanoBEIR，`MultiVectorInformationRetrievalEvaluator`、`MultiVectorRerankingEvaluator`、`MultiVectorTripletEvaluator` 和 `MultiVectorDistillationEvaluator` 涵盖了对你自己数据的常见评估设置。它们在 [评估 API 参考](https://sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html) 中有记录。## 从 PyLate 或 colpali-engine 迁移

`MultiVectorEncoder` 整合了这两个库的建模、推理、训练和评估功能。所有 PyLate 检查点都可以直接加载，[支持的模型](https://huggingface.co/blog/multi-vector-encoder#supported-models)列出了 colpali-engine 检查点以及仍需传递的 `revision` 参数（如果需要）。如果你正在迁移，以下是需要更改的调用：

| PyLate | Sentence Transformers |
| --- | --- |
| `pylate.models.ColBERT(model_name_or_path=...)` | `MultiVectorEncoder(...)` |
| `model.encode(..., is_query=True)` | `model.encode_query(...)` |
| `model.encode(..., is_query=False)` | `model.encode_document(...)` |
| `pylate.scores.colbert_scores` | `model.similarity` |
| `pylate.indexes.PLAID` / `pylate.retrieve.ColBERT` | 无等效项，保持使用 PyLate 的 PLAID 或参见[索引化](https://huggingface.co/blog/multi-vector-encoder#indexing) |

| colpali-engine | Sentence Transformers |
| --- | --- |
| `ColQwen2.from_pretrained(...)` + `ColQwen2Processor` | `MultiVectorEncoder(...)` |
| `processor.process_queries(...)` + `model(**batch)` | `model.encode_query(queries)` |
| `processor.process_images(...)` + `model(**batch)` | `model.encode_document(images)` |
| `processor.score_multi_vector(qs, ds)` | `model.similarity(query_embeddings, document_embeddings)` |
| `mask_non_image_embeddings=True` | `MultiVectorMask(keep_only_token_ids=[...])` |
| `HierarchicalTokenPooler` | `HierarchicalTokenPooling` |
| `colpali_engine.interpretability` | `sentence_transformers.multi_vector_encoder.interpretability` |

一个值得注意的区别是：在**裸**（非 ColBERT）检查点上，PyLate 的 `ColBERT("bert-base-uncased")` 默认应用经典配方，而 `MultiVectorEncoder("bert-base-uncased")` 构建的是普通堆栈，将前缀、查询扩展和跳过列表作为显式选择。训练损失和评估器的等效项，以及数据处理的差异，可参见[迁移指南](https://sbert.net/docs/migration_guide.html#migrating-from-pylate)。

请注意，保存兼容性是单向的：PyLate、Stanford-NLP ColBERT 和 colpali-engine 检查点都可以加载到 `MultiVectorEncoder` 中，但 `MultiVectorEncoder.save_pretrained` 的输出无法被它们中的任何一个加载。

## 支持的模型

在 Hub 上带有 [`multi-vector` 和 `sentence-transformers` 标签](https://huggingface.co/models?library=sentence-transformers&other=multi-vector)的模型是保持最新的列表，我们正在努力为每个可用模型添加这些标签。下表是我们直接测试的模型，应将其视为起点而非完整集合。特别是对于文本检索，任何 PyLate 或 Stanford-NLP ColBERT 检查点都可以加载，无论是否已添加标签。

某些条目需要先在其仓库中添加小的 Sentence Transformers 配置，其中几个在撰写本文时仍是开放的拉取请求。如果下表列出了 `revision`，请在该拉取请求合并之前传递它，之后仅使用普通的模型名称即可：

```python
model = MultiVectorEncoder("vidore/colqwen-omni-v0.1", revision="refs/pr/N")
```

### 文本检索模型

这些模型在加载时会从保存的配置中恢复其训练的前缀 token、查询扩展和标点跳过列表。

NanoBEIR 列报告了 13 个 [NanoBEIR 数据集](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en)的平均 NDCG@10（越高越好），每个数据集是 BEIR 数据集的 50 个查询子样本，作为英语文本检索质量的快速代理指标。我们使用 `MultiVectorNanoBEIREvaluator` 计算主要为英语的模型的分数。`-` 表示该模型未在其上评估。请注意，NanoBEIR 是一个小型基准测试，其分数不能替代在你自己的数据上进行评估，这始终是选择模型的正确方式。

| 模型 | 参数量 | 维度 | NanoBEIR | 备注 |
| --- | --- | --- | --- | --- |
| [lightonai/LateOn-regularized](https://huggingface.co/lightonai/LateOn-regularized) | 149M | 128 | 0.6897 | \- |
| [lightonai/LateOn-hpool-regularized](https://huggingface.co/lightonai/LateOn-hpool-regularized) | 149M | 128 | 0.6876 | \- |
| [lightonai/LateOn](https://huggingface.co/lightonai/LateOn) | 149M | 128 | 0.6868 | \- |
| [LiquidAI/LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M) | 353M | 128 | 0.6864 | 需要 `trust_remote_code=True` |
| [lightonai/mLateOn](https://huggingface.co/lightonai/mLateOn) | 307M | 128 | 0.6851 | \- |
| [VAGOsolutions/SauerkrautLM-Multi-ModernColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Multi-ModernColBERT) | 149M | 128 | 0.6741 | \- |
| [lightonai/GTE-ModernColBERT-v1](https://huggingface.co/lightonai/GTE-ModernColBERT-v1) | 149M | 128 | 0.6720 | \- |
| [topk-io/Iso-ModernColBERT](https://huggingface.co/topk-io/Iso-ModernColBERT) | 149M | 128 | 0.6687 | \- |
| [perplexity-ai/pplx-embed-v1-late-0.6b](https://huggingface.co/perplexity-ai/pplx-embed-v1-late-0.6b) | 596M | 128 | 0.6662 | 需要 `trust_remote_code=True` |
| [VAGOsolutions/SauerkrautLM-Multi-Reason-ModernColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Multi-Reason-ModernColBERT) | 149M | 128 | 0.6616 | \- |
| [lightonai/ColBERT-Zero](https://huggingface.co/lightonai/ColBERT-Zero) | 149M | 128 | 0.6569 | \- |
| [answerdotai/answerai-colbert-small-v1](https://huggingface.co/answerdotai/answerai-colbert-small-v1) | 33M | 96 | 0.6550 | \- |
| [mixedbread-ai/mxbai-edge-colbert-v0-32m](https://huggingface.co/mixedbread-ai/mxbai-edge-colbert-v0-32m) | 32M | 64 | 0.6524 | \- |
| [LiquidAI/LFM2-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2-ColBERT-350M) | 353M | 128 | 0.6441 | \- |
| [mixedbread-ai/mxbai-edge-colbert-v0-17m](https://huggingface.co/mixedbread-ai/mxbai-edge-colbert-v0-17m) | 17M | 48 | 0.6407 | \- |
| [lightonai/colbertv2.0](https://huggingface.co/lightonai/colbertv2.0) | 110M | 128 | 0.6201 | \- |
| [lightonai/LateOn-Code](https://huggingface.co/lightonai/LateOn-Code) | 149M | 128 | 0.6169 | \- |
| [lightonai/Agent-ModernColBERT](https://huggingface.co/lightonai/Agent-ModernColBERT) | 149M | 128 | 0.6164 | \- |
| [lightonai/Reason-ModernColBERT](https://huggingface.co/lightonai/Reason-ModernColBERT) | 149M | 128 | 0.6078 | \- |
| [colbert-ir/colbertv2.0](https://huggingface.co/colbert-ir/colbertv2.0) | 110M | 128 | 0.6053 | \- |
| [VAGOsolutions/SauerkrautLM-Reason-EuroColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Reason-EuroColBERT) | 212M | 128 | 0.6039 | \- |
| [VAGOsolutions/SauerkrautLM-EuroColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-EuroColBERT) | 212M | 128 | 0.5965 | \- |
| [antoinelouis/colbert-xm](https://huggingface.co/antoinelouis/colbert-xm) | 853M | 128 | 0.5915 | \- |
| [mixedbread-ai/mxbai-colbert-large-v1](https://huggingface.co/mixedbread-ai/mxbai-colbert-large-v1) | 335M | 128 | 0.5733 | \- |
| [lightonai/LateOn-Code-edge](https://huggingface.co/lightonai/LateOn-Code-edge) | 17M | 48 | 0.5274 | \- |
| [NeuML/biomedbert-base-colbert](https://huggingface.co/NeuML/biomedbert-base-colbert) | 110M | 128 | 0.4320 | \- |
| [yjoonjang/colbert-ko-v1](https://huggingface.co/yjoonjang/colbert-ko-v1) | 149M | 128 | \- | \- |
| [ytu-ce-cosmos/turkish-colbert](https://huggingface.co/ytu-ce-cosmos/turkish-colbert) | 111M | 256 | \- | \- |
| [samheym/GerColBERT](https://huggingface.co/samheym/GerColBERT) | 110M | 128 | \- | \- |

### 视觉文档检索模型

ColPali 风格的模型将页面图像作为文档嵌入，将文本作为查询嵌入。

NanoViDoRe 列报告了 [NanoViDoRe v3](https://huggingface.co/datasets/lightonai/NanoViDoRe_v3) 的平均 NDCG@10（越高越好），这是一个紧凑的视觉文档检索基准测试，涵盖 8 个子集（英语和法语的计算机科学、能源、金融、人力资源、工业、制药和物理）。与 NanoBEIR 类似，NanoViDoRe 是一个小型基准测试，不应替代在你自己的数据上进行评估。

| 模型 | 参数量 | 维度 | NanoViDoRe | 备注 |
| --- | --- | --- | --- | --- |
| [webAI-Official/webAI-ColVec1.1-8b](https://huggingface.co/webAI-Official/webAI-ColVec1.1-8b) | 8.4B | 640 | 0.6580 | 需要 `trust_remote_code=True` |
| [webAI-Official/webAI-ColVec1.1-4b](https://huggingface.co/webAI-Official/webAI-ColVec1.1-4b) | 4.5B | 640 | 0.6520 | 需要 `trust_remote_code=True` |
| [tencent/EVIE-Preview-4.5B](https://huggingface.co/tencent/EVIE-Preview-4.5B) | 4.54B | 128 | 0.6405 | \- |
| [TomoroAI/tomoro-colqwen3-embed-8b](https://huggingface.co/TomoroAI/tomoro-colqwen3-embed-8b) | 8.8B | 320 | 0.6206 | 需要 `trust_remote_code=True` |
| [TomoroAI/tomoro-colqwen3-embed-4b](https://huggingface.co/TomoroAI/tomoro-colqwen3-embed-4b) | 4.4B | 320 | 0.6019 | 需要 `trust_remote_code=True` |
| [vidore/colqwen2.5-v0.2](https://huggingface.co/vidore/colqwen2.5-v0.2) | 3.8B | 128 | 0.5402 | \- |
| [vidore/colqwen2.5-v0.1](https://huggingface.co/vidore/colqwen2.5-v0.1) | 3.8B | 128 | 0.5395 | \- |
| [vidore/colqwen-omni-v0.1](https://huggingface.co/vidore/colqwen-omni-v0.1) | 4.4B | 128 | 0.5309 | \- |
| [vidore/colpali-v1.3](https://huggingface.co/vidore/colpali-v1.3) | 2.9B | 128 | 0.4802 | \- |
| [vidore/colpali-v1.3-hf](https://huggingface.co/vidore/colpali-v1.3-hf) | 2.9B | 128 | 0.4793 | \- |
| [vidore/colpali-v1.2](https://huggingface.co/vidore/colpali-v1.2) | 2.9B | 128 | 0.4691 | \- |
| [vidore/colqwen2-v1.0](https://huggingface.co/vidore/colqwen2-v1.0) | 2.2B | 128 | 0.4685 | \- |
| [vidore/colqwen2-v0.1](https://huggingface.co/vidore/colqwen2-v0.1) | 2.2B | 128 | 0.4526 | \- |
| [vidore/colpali](https://huggingface.co/vidore/colpali) | 2.9B | 128 | 0.4516 | \- |
| [vidore/colpali-v1.1](https://huggingface.co/vidore/colpali-v1.1) | 2.9B | 128 | 0.4314 | \- |
| [vidore/colsmolvlm-v0.1](https://huggingface.co/vidore/colsmolvlm-v0.1) | 2.1B | 128 | 0.4054 | \- |
| [vidore/colpali-hard-v1.1](https://huggingface.co/vidore/colpali-hard-v1.1) | 2.9B | 128 | 0.3949 | \- |
| [vidore/colSmol-500M](https://huggingface.co/vidore/colSmol-500M) | 507M | 128 | 0.3459 | \- |
| [vidore/colSmol-256M](https://huggingface.co/vidore/colSmol-256M) | 256M | 128 | 0.2673 | \- |
| [ModernVBERT/colmodernvbert](https://huggingface.co/ModernVBERT/colmodernvbert) | 252M | 128 | 0.2632 | \- |
| [vidore/colpali-v1.2-hf](https://huggingface.co/vidore/colpali-v1.2-hf) | 2.9B | 128 | \- | \- |
| [vidore/colqwen2-v1.0-hf](https://huggingface.co/vidore/colqwen2-v1.0-hf) | 2.2B | 128 | \- | \- |

这些模型大多数是 LoRA 适配器仓库，在加载时直接将适配器应用到其基础模型上。有些还在 Hub 上有 `-merged` 版本（例如 [vidore/colpali-v1.3-merged](https://huggingface.co/vidore/colpali-v1.3-merged)），其中适配器已合并到权重中。

三个 `-hf` 条目是 transformers 原生的 `*ForRetrieval` 移植版本。它们无需任何配置即可加载，但更多地使用 `transformers` 的建模而非 `sentence_transformers`。通常，最好使用原始模型，因为移植版本的得分大致相同。

## 致谢

Sentence Transformers 中的晚期交互建立在许多早期工作的基础上。感谢 Omar Khattab 和 Matei Zaharia 提出的 [ColBERT](https://arxiv.org/abs/2004.12832)，这里的一切都源于此；感谢 LightOn 团队（Antoine Chaffin、Raphael Sourty、Paulo Moura 和 Amélie Chatelain）提供的 [PyLate](https://github.com/lightonai/pylate) 和 [fast-plaid](https://github.com/lightonai/fast-plaid)，它们多年来一直支持晚期交互，并在很大程度上塑造了上述 API。

感谢 ColPali 团队（Manuel Faysse、Hugues Sibille、Tony Wu、Bilel Omrani、Gautier Viaud、Céline Hudelot 和 Pierre Colombo）提出的 [ColPali](https://arxiv.org/abs/2407.01449) 和 colpali-engine，它们将晚期交互引入页面图像；感谢 Benjamin Clavié、Antoine Chaffin 和 Griffin Adams 提出的 [token 池化](https://arxiv.org/abs/2409.14683v1)。

同样感谢核心 MTEB 团队，包括 Kenneth Enevoldsen、Roman Solomatin 和许多其他人，感谢 [MTEB](https://github.com/embeddings-benchmark/mteb) 以及那些支撑信息检索研究运行的幕后工作。

还要感谢所有训练并发布[支持的模型](https://huggingface.co/blog/multi-vector-encoder#supported-models)中检查点的人。没有他们，这篇文章将无从衡量。

## 其他资源

### 文档

- [Multi-Vector Encoder > 使用指南](https://sbert.net/docs/multi_vector_encoder/usage/usage.html)
- [Multi-Vector Encoder > 预训练模型](https://sbert.net/docs/multi_vector_encoder/pretrained_models.html)
- [Multi-Vector Encoder > 创建自定义模型](https://sbert.net/docs/multi_vector_encoder/usage/custom_models.html)
- [Multi-Vector Encoder > 加速推理](https://sbert.net/docs/multi_vector_encoder/usage/efficiency.html)
- [Multi-Vector Encoder > API 参考](https://sbert.net/docs/package_reference/multi_vector_encoder/index.html)
- [安装指南](https://sbert.net/docs/installation.html)
- [迁移指南](https://sbert.net/docs/migration_guide.html)

### 示例脚本

- [语义搜索](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/applications/semantic_search.py)
- [检索与重排](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/applications/retrieve_rerank.py)
- [Token 池化](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/compression/token_pooling.py)
- [ColPali 热力图](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/interpretability/heatmap.py)
- [文本相似度图](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/interpretability/text_similarity_map.py)
- [NanoBEIR 评估](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/evaluation/nano_beir.py)

### 训练

要了解如何在自己的数据上训练或微调这些模型：

- [Multi-Vector Encoder > 训练概览](https://sbert.net/docs/multi_vector_encoder/training_overview.html)
- [Multi-Vector Encoder > 损失函数概览](https://sbert.net/docs/multi_vector_encoder/loss_overview.html)
- [Multi-Vector Encoder > 训练示例](https://sbert.net/docs/multi_vector_encoder/training/examples.html)
- [LateOn 和 mLateOn 训练脚本](https://github.com/lightonai/mdenseon-mlateon)：LightOn 为 LateOn、mLateOn、DenseOn 和 mDenseOn 提供的 PyLate 配方，其中微调脚本展示了将 16,384 个样本的批次分割为 16 个迷你批次等实用细节。

### Hugging Face Hub

- [Hub 上的多向量模型](https://huggingface.co/models?library=sentence-transformers&other=multi-vector)
- [Hub 上的 Sentence Transformers 数据集](https://huggingface.co/datasets?other=sentence-transformers)

### 配套博文

- [使用 Sentence Transformers 训练和微调嵌入模型](https://huggingface.co/blog/train-sentence-transformers)：纯文本密集嵌入模型的通用训练指南。
- [使用 Sentence Transformers 训练和微调重排器模型](https://huggingface.co/blog/train-reranker)：交叉编码器训练，添加精确第二阶段的另一种方式。
- [使用 Sentence Transformers 训练和微调稀疏嵌入模型](https://huggingface.co/blog/train-sparse-encoder)：SPLADE 和其他稀疏编码器，它们在混合搜索中与晚期交互结合良好。
- [Sentence Transformers 的多模态嵌入和重排器模型](https://huggingface.co/blog/multimodal-sentence-transformers)：单向量多模态模型，ColPali 风格检索的密集对应物。
- [使用 Sentence Transformers 训练和微调多模态嵌入和重排器模型](https://huggingface.co/blog/train-multimodal-sentence-transformers)：包括使用单向量模型的视觉文档检索演练。
- [🪆 Matryoshka 嵌入模型简介](https://huggingface.co/blog/matryoshka)：按维度缩小密集嵌入，就像 token 池化按数量缩小多向量一样。
