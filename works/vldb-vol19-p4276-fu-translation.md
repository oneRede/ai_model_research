---
sourceUrl: "https://www.vldb.org/pvldb/vol19/p4276-fu.pdf"
sourceTitle: "OmniTable: A Unified Wide-Table System for Petabyte-Scale LLM Data Curation and Exploration"
title: "OmniTable: 面向 PB 级 LLM 数据策展与探索的统一宽表系统"
authors: "Yuzhuo Fu, Xiangchun Wang, Chao Huang, et al."
source: "VLDB 2026, Vol. 19, No. 12"
doi: "10.14778/3827998.3828032"
translationDate: "2026-09-03"
translator: "Claude (Opus 5)"
extractedVia: "pdftotext"
capturedAt: "2026-09-03T03:15:00.000Z"
pipelineRunId: "20260903-vldb-p4276"
pipelineSource: "translate/20260903-vldb-p4276/works-ready/vldb-vol19-p4276-fu-translation.md"
---# OmniTable: 面向 PB 级 LLM 数据策展与探索的统一宽表系统

## 作者信息

**Yuzhuo Fu**  
fuyuzhuo.fyz@antgroup.com  
AntGroup（蚂蚁集团）

**Xiangchun Wang**  
wangxiangchun.wxc@antgroup.com  
AntGroup

**Chao Huang**  
zhonggong.hc@antgroup.com  
AntGroup

**Liyi Wang**  
banzhu.wly@antgroup.com  
AntGroup

**Binwei Zeng**  
binwei.zbw@antgroup.com  
AntGroup

**Yuhan Wang**  
heqi.wyh@antgroup.com  
AntGroup

**Taotao Nie**  
nietaotao.ntt@antgroup.com  
AntGroup

**Dongke Hu**  
dongke.hudk@antgroup.com  
AntGroup

**Wang Hong**  
hongwang.hw@antgroup.com  
AntGroup

**Jiayi Wang**  
jiaer.wjy@antgroup.com  
AntGroup

**Wenwen Cui**  
cww516675@antgroup.com  
AntGroup

**Zhuyan Zhou**  
zhouzhuyan.zzy@antgroup.com  
AntGroup

**Yushun Guo**  
guoyushun.gys@antgroup.com  
AntGroup

**Yuhan Xing**  
xingyuhan.xyh@antgroup.com  
AntGroup

**Jiaxin Lian**  
lianjiaxin.ljx@antgroup.com  
AntGroup

**Peng Lin**  
peng.linlp@antgroup.com  
AntGroup

**Qing Cui**  
cuiqing.cq@antgroup.com  
AntGroup

**Wenhui Shi**  
yushun.swh@antgroup.com  
AntGroup

## 摘要

数据策展是工业级大语言模型（LLM）开发中的关键瓶颈，其中 PB 级的非结构化语料分散在数百张物理表中，特征工程依赖于手动的、以表为中心的流水线编排，而数据血缘在很大程度上处于缺失状态。我们提出 OmniTable 作为一个统一宽表层的架构蓝图，其核心设计理念是**逻辑统一、物理分离**（Logical Unification, Physical Separation），面向 PB 级 LLM 数据策展与探索场景。

OmniTable 做出四项贡献：

**(1) 统一宽表抽象**，通过逻辑-物理映射，在单一逻辑模式下整合多源异构数据和数千个派生特征；

**(2) 声明式特征生命周期管理**，自动化依赖解析、执行计划生成、算子融合和血缘追踪，以"声明-执行"范式取代手动流水线编排；

**(3) 具备自治治理能力的自适应执行引擎**，通过异构计算路由（CPU/GPU）、自适应调优、UDF 级容错和自动化存储布局优化，实现稳定的 PB 级特征回填；

**(4) 混合加速的数据探索**，结合全局 ID 索引、透明 OLAP 下推和后台物化视图，实现秒级点查和超过 20 TB/小时的过滤导出。

在生产环境中，OmniTable 管理超过 35 PB 的训练数据，涵盖 web、code、PDF 和 SFT 领域，将人工参与的策展周期从约 14 天缩短至约 2.5 天（5.6 倍提升），同时保证了一致的特征版本管理、可审计的数据血缘以及最少的人工干预。

**PVLDB 引用格式：**  
Yuzhuo Fu, Xiangchun Wang, Chao Huang, Liyi Wang, Binwei Zeng, Yuhan Wang, Taotao Nie, Dongke Hu, Wang Hong, Jiayi Wang, Wenwen Cui, Zhuyan Zhou, Yushun Guo, Yuhan Xing, Jiaxin Lian, Peng Lin, Qing Cui, and Wenhui Shi. OmniTable: A Unified Wide-Table System for Petabyte-Scale LLM Data Curation and Exploration. PVLDB, 19(12): 4276 - 4289, 2026.  
doi:10.14778/3827998.3828032

---

## 1 引言

大语言模型（Large Language Models, LLM）如 GPT-4 [2] 和 Llama-3 [31] 遵循缩放定律（scaling laws）[35, 38]：其能力随着参数规模、计算量和训练数据的增加而提升 [17, 45]。随着模型架构逐渐趋同 [66]，**数据策展**——即收集、清洗、丰富和过滤异构语料——已成为关键瓶颈 [43, 49, 51, 69]。在 PB 级规模下，传统的结构化数据 ETL（提取-转换-加载）范式已不足以应对 LLM 治理的需求 [72]。现有的湖仓格式（如 Iceberg/Delta）提供了 ACID（原子性、一致性、隔离性、持久性）和模式演化能力，但在很大程度上仍是**以表为中心**的。而在 LLM 策展中，迭代是**以特征为中心**的：列通过 UDF（用户定义函数）依赖 DAG（有向无环图）计算，并且通常需要 CPU/GPU 路由。OmniTable 针对这些缺口，通过目录驱动的逻辑统一和特征中心的执行来填补空白。

在实践中，工业级 LLM 数据准备工作流往往退化为我们所称的**管道迷宫**（pipeline maze），其特征表现为三大痛点：

**(1) 数据孤岛**：来自数十个数据源的语料分散在数百张物理表中，使跨数据集的发现变得极为困难。

**(2) 昂贵的特征工程**：添加单个新特征需要在所有相关数据集上手动协调任务——在一个案例中，工程师不得不"将 106 张表拖放到任务画布上"来完成一个特征的计算。

**(3) 数据血缘缺失**：UDF 逻辑分散在多个代码库中，缺乏集中的版本控制，导致特征定义不一致，数据血缘和特征定义未被系统化地记录；因此，团队无法可靠地追溯每次数据/特征迭代如何影响下游训练和模型质量 [54, 56, 65]。

本文做出以下贡献：

- **统一宽表抽象**。一种逻辑数据模型，在单一模式下整合多源原始数据、多阶段处理结果和数千个派生特征，消除数据孤岛（§4.1–4.2）。

- **特征生命周期管理**。一种以特征为中心的范式，用户声明计算逻辑，系统自动解析依赖、生成执行计划、执行算子融合，并维护完整的数据血缘（§4.3）。

- **自治治理与自适应执行引擎**。一个智能引擎，在 CPU/GPU 后端之间路由任务，具备自适应调优和 UDF 级容错能力，并通过自治的后台存储优化实现长期 PB 级可扩展性（§4.5）。

- **高性能混合加速探索**。一个查询服务，结合全局 ID 索引、透明 OLAP 下推和后台物化视图，实现秒级点查和超过 20 TB/小时的过滤导出（§4.4）。

本文的组织结构如下：§2 通过真实场景挑战阐述设计动机；§3 呈现系统概览；§4 详述设计与实现；§5 报告实验结果；§6 分享经验教训；§7 讨论相关工作；§8 总结全文。

---

## 2 动机与挑战

### 2.1 LLM 数据预处理的工作流

在工业级 LLM 开发中，预处理类似于一个**漏斗**（funnel）[14, 50, 64]：原始语料经过解析、清洗、去重 [16, 20, 40]、质量评分、分词 [59, 60, 74] 和样本组装。在实践中，它退化为一个碎片化的管道迷宫，缺乏统一抽象，每次迭代都会产生一次性使用的表和临时作业。

Figure 1 总结了从异构数据源 [5, 39, 44] 经过多个引擎（Spark [73]、MaxCompute SQL [68]、GPU 推理）到孤立输出的流程。这导致了发现困难、逐表特征回填（例如，添加 PPL [22, 42]）以及由于血缘缺失而导致的故障定位困难 [51, 56]。

**Figure 1：工业 LLM 数据预处理中的管道迷宫**

数据从异构源（顶部）流经碎片化的处理流水线（中部），生成孤立的、一次性的数据集（底部）。

*(注：原图包含三层架构示意图，由于 PDF 提取限制，部分格式可能不完整，详见原文 Figure 1)*

**Source Layer（数据源层）**：
- Public Web Dumps：Common Crawl、Internet HTML、PDF Dump
- Internal Logs：MaxCompute Table、App Events、Server Logs
- Third-party Corpora：Purchased Datasets、Licensed Data
- Historical Assets：Legacy Tables/Data、Archive Files/Data
- 存储格式：WARC / JSONL / PARQUET / CSV、MaxCompute、OSS（对象存储）

**Processing Layer（处理层 - "Pipeline Maze"）**：
- 处理步骤：Parsing（HTML/PDF）、Cleaning（noise/encode）、Dedup（MD5/SimHash）、Quality Scoring（model/rules）、Domain Tag（Math/Code/…）、Safety & Compliance（detox/PII/decontam）、Tokenization
- 典型问题：
  - "Where is all the math data?"（所有数学数据在哪里？）
  - Broken Lineage（血缘断裂）
  - UDF OOM（UDF 内存溢出）
  - "Why my UDF/GPU jobs failed?"（为什么我的 UDF/GPU 作业失败？）
  - Manual Tuning（手动调优）
  - "I have to launch 106 tasks to finish all data processings."（我必须启动 106 个任务才能完成所有数据处理）
  - Version Drift（版本漂移）
  - "Why is this feature definition different from last time?"（为什么这次特征定义和上次不同？）
- 产生大量临时表（tmp_table）
- **以流水线为中心的生产模式导致表分散、冗余重算、复用性差和效率低**

**Dataset Layer（数据集层）**：
- Pretraining Datasets：dataset_v1、dataset_v2
- SFT Datasets：dataset_v1、dataset_v2
- RAG / Retrieval Corpora：dataset_v1、dataset_v2
- Evaluation Datasets：dataset_v1、dataset_v2
- **一次性使用的资产，缺乏统一的跨数据集探索能力**

### 2.2 挑战

我们将上述痛点提炼为四个挑战，这些挑战定义了 OmniTable 的设计需求。

**C1：异构性与碎片化**。LLM 语料来自多样化的数据源（公共爬虫、内部日志、采购数据），存储格式异构，在 CPU 和 GPU 引擎上处理，运行时环境和故障语义不一致 [37, 43]。如果没有统一的数据抽象，每个数据源或引擎都需要独立的流水线，用户无法获得跨源和跨处理阶段的一致视图。

**C2：规模与性能**。系统必须处理数百 PB 的数据，持续以 PB/天的规模写入，支持数千个逻辑列 [25, 63]，同时支持交互式探索（秒级点查）和高吞吐导出（≥20 TB/h）。频繁的增量写入会引发小文件和分区爆炸，需要在混合工作负载下实现可扩展的性能。

**C3：敏捷性与迭代速度**。研究人员需要频繁验证不同的数据子集、过滤策略和特征集，通过消融实验进行验证，理想情况下每天都能进行 [53]。然而，在传统工作流中，迭代的单元是单张表和单个任务，因此添加或修改一个特征需要在所有受影响的数据集上重新编排流水线，成本随数据集数量线性或超线性增长。系统应将迭代单元从物理表转变为声明式特征操作。

**C4：可管理性与可追溯性**。特征逻辑分散在多个代码库中，缺乏集中的版本控制。过时的血缘信息 [54, 65] 导致定义漂移和结果不可复现。从声明到计算再到回填的完整特征生命周期必须自动生成可查询的血缘记录，以便故障排查、审计和复现。

---

## 3 系统概览

为了应对 §2 中提出的挑战，OmniTable 采用**统一宽表**作为其核心抽象，并且关键在于，使系统成为**以特征为中心**的：列是具有注册 UDF 定义、依赖 DAG、版本管理和引擎偏好（CPU/GPU）的一等资产。这将生命周期从以流水线为中心的"表和任务"转变为数据资产（行）和特征资产（列）的持续演化。

### 3.1 逻辑统一、物理分离

OmniTable 呈现单一的逻辑宽表视图，同时允许底层有多种物理布局。物理分离和查询驱动的物化可能会为热列组增加约 8–15% 的存储开销，但将端到端策展延迟降低了 5.6 倍，并减少了 73% 的手动操作（§4.4）。

**逻辑统一**。所有数据源、处理阶段和派生特征都作为一个逻辑表的列呈现。用户通过**摄取**（Ingestion，添加行并进行批次注册）和**特征工程**（Feature Engineering，通过声明式方式添加列，自动化依赖和血缘管理）进行操作。

**物理分离**。目录服务（Catalog，§4.1）将逻辑列映射到物理表族（table families），实现自治的拆分/合并/物化，以处理小文件、列数限制和混合工作负载，而不改变逻辑语义。

### 3.2 逻辑数据模型

OmniTable 的逻辑数据模型围绕四个原则构建：**全局主键对齐**、**阶段感知的数据演化**、**无界的特征列扩展**和**批次级治理**。每行代表一个可追溯的数据实体；每列代表该实体在某个处理阶段的状态或派生的特征值。统一模式通过以下 DDL 说明：

```sql
-- Listing 1: OmniTable 逻辑模式（示例）
CREATE TABLE OmniTable (
  -- 全局主键 & 血缘锚点
  _ai_unique_id_ STRING NOT NULL,
  
  -- 摄取批次 / 数据源标签
  _ai_append_name_ STRING NOT NULL,
  
  -- 核心数据列（阶段感知）
  RawData        STRUCT<...>,      -- 原始数据
  ProcessedData  STRUCT<...>,      -- 清洗后的中间表示
  TrainableData  STRUCT<...>,      -- 可训练形式
  
  -- 动态增长的特征列
  Feature_1      <Type1>,
  ...
  Feature_N      <TypeN>
);
```

**`_ai_unique_id_`** 作为全局主键，用于跨数据源、跨阶段和跨特征的对齐，支持特征回填连接、点查和完整血缘审计。

三个核心列组——**RawData**、**ProcessedData** 和 **TrainableData**——分别代表原始负载、清洗后的中间表示和可训练形式，可选的版本后缀（如 `ProcessedData_v2`）将处理迭代捕获为版本化的列。

**特征列** `Feature_1...Feature_N` 容纳派生信息，如质量评分、领域标签、合规标记和去重签名。显式的列式表示使特征能够被注册、版本化、依赖解析并自动刷新，直接用于过滤、统计和导出。

**`_ai_append_name_`** 标识摄取数据的批次、来源和版本，使批次成为治理的基本单元，用于审计、任务拆分和查询剪枝。

上述 DDL 描述的是逻辑契约，而非物理约束：目录服务维护逻辑到物理的映射，透明地实现物理拆分、物化和索引（§4.5）。

### 3.3 系统架构

如 Figure 2 所示，OmniTable 采用以目录服务为中心的面向服务架构，由五个核心服务组成，协同形成摄取（添加行）、特征回填（添加列）、探索（查询和导出）和治理（后台优化）的端到端闭环。

**Figure 2：OmniTable 系统架构**

*(注：原图展示了分层架构，由于 PDF 提取限制，部分格式可能不完整，以下为结构化描述)*

**Top Layer（入口层 - 用户界面）**：
- 用户角色：Data Engineers（数据工程师）、LLM Researchers（LLM 研究员）、Data Analysts（数据分析师）
- 统一接口：CLI / SDK / SQL，可选 Notebook / Web UI

**Core Layer（核心服务层）**：

1. **Ingestion Service（摄取服务 - 添加行）**
   - 功能：Ingest、ID / Batch stamp
   - 示例：`_ai_unique_id_=9f2a...`, `_ai_append_name_=cc_2024_05`

2. **Catalog Service（目录服务）**
   - 中央元数据平面
   - 维护：Schema & Mapping、Feature Registry、Data Lineage

3. **Feature & Execution Engine（特征与执行引擎 - 添加列）**
   - 功能：DAG Plan、Route、Backfill
   - 与 Materialized View 协同

4. **Exploration Service（探索服务 - 查询/导出）**
   - 功能：SQL、Prune、Export
   - 查询示例：`WHERE _ai_unique_id_='9f2a...'`
   - 加速路径：
     - (A) Global ID Index - Point Lookup（全局 ID 索引 - 点查）
     - (B) OLAP Offloading - Aggregates（OLAP 下推 - 聚合）
     - (C) Materialization - Join Elimination（物化 - 消除连接）

5. **Autonomous Governance Service（自治治理服务）**
   - 功能：Row / Column Split、Meta Update、Compact、Monitor

**Bottom Layer（物理层 - 存储与计算）**：
- **物理分离存储（Table Family）**：
  - Physical Tables、Row Partitions、Column Shards
  - 存储引擎：MaxCompute（数据仓库）/ OSS（对象存储）
  - 读取原始/处理后/可训练数据，写入特征列
- **异构计算后端**：
  - CPU engines: Spark / MaxCompute SQL
  - GPU engines: Spark / Internal GPU inference Service

**数据流与控制流**：
- Metadata Interaction（元数据交互）
- Data Flow（数据流）
- Control Flow（控制流）

**目录服务（Catalog Service）**。目录服务作为权威的元数据平面和一致性决策点。它维护逻辑宽表模式、逻辑到物理的映射、特征定义（包括列级依赖 DAG），以及索引和物化视图的注册表。所有前端操作和后端优化都通过目录服务协调，将视图稳定性与物理布局可演化性解耦。

**摄取服务（Ingestion Service）**。该服务为多源异构数据（MaxCompute 表、OSS [41] 文件）提供统一的行添加入口点。除了数据传输外，它还执行字段映射、生成全局主键 `_ai_unique_id_`、为每条记录标记 `_ai_append_name_`，并在目录服务中原子地注册批次元数据，将离散的数据集转化为受治理的资产单元。

**特征与执行引擎（Feature & Execution Engine）**。该引擎将声明式特征定义转化为物理执行计划。它通过目录服务解析依赖，按拓扑顺序构建最小闭包执行 DAG，并智能地将任务路由到异构后端——Spark/MaxCompute SQL [11, 73] 用于 CPU 侧 ETL 和 UDF 计算，GPU 推理平台用于模型评分。在执行期间，引擎管理并发控制、检查点恢复、故障重试和结果回写，然后将列状态、版本和血缘更新同步到目录服务。

**探索服务（Exploration Service）**。该服务处理混合工作负载，包括交互式探索、异常回溯和训练数据导出。它使用目录服务的元数据将逻辑宽表上的 SQL 转换为物理执行计划，应用谓词下推 [47]、列剪枝 [1] 和批次剪枝。三种互补的加速路径自动选择：全局 ID 索引用于在 `_ai_unique_id_` 上进行秒级点查，透明 OLAP 下推（通过 ClickHouse [55]）用于聚合查询，以及后台物化视图用于在过滤导出中消除运行时 JOIN。

**自治治理服务（Autonomous Governance Service）**。该后台服务在无需用户干预的情况下维护长期性能。它监控存储模式（小文件密度、分区倾斜、列增长）和查询模式（热列组合、频繁过滤器），然后触发事务性后台优化——小文件压实、行/列拆分和物化视图构建 [48]。所有更改通过目录服务的版本控制与前端操作隔离，完成后注册回目录服务，使后续查询透明受益。

---

## 4 系统设计与实现

本节详述每个核心服务的内部设计和关键实现，按数据生命周期组织：目录服务（§4.1）、摄取服务（§4.2）、特征与执行引擎（§4.3）、探索服务（§4.4）和自治治理服务（§4.5）。

### 4.1 目录服务

目录服务是 OmniTable 的权威元数据平面。所有前端操作（摄取、特征回填、查询导出）和后端优化（拆分、合并、物化）都使用目录服务作为统一的协调点：前端服务获取逻辑到物理的映射以生成正确的执行计划，后端服务注册优化结果，使前端查询透明受益。这一设计将逻辑视图稳定性与物理布局可演化性解耦。

#### 4.1.1 逻辑-物理模式映射

用户看到的是具有统一模式的单一逻辑宽表，但该表实际上由多张物理表支撑——一个**表族**（Table Family）。目录服务维护一个五层实体模型，包括 **LogicalTable**、**LogicalColumn**、**PhysicalTableGroup**、**PhysicalTable** 和 **PhysicalColumn**。

一个 **LogicalTable** 对应一个完整的面向用户的宽表（例如 `aidata://tables/web`）。每个 **LogicalColumn** 携带语义信息（名称、类型、分析类型、注释）。**PhysicalTableGroup** 是按功能或批次分组物理表的中间层。每个 **PhysicalTable** 驻留在底层引擎（MaxCompute 或 OSS）上，具有存储路径、分区信息和文件格式等属性。**PhysicalColumn** 通过目录服务中的双向引用链接到 LogicalColumn。

这种多层映射的关键优势是**物理布局可演化性**。当后端治理服务（§4.5）检测到物理表超过存储引擎的列数限制（例如 MaxCompute 的约 1200 列限制）时，系统仅通过更新目录服务中受影响的映射指针来自动执行列拆分，而无需修改任何逻辑模式。类似地，小分区合并在数据重写后原子地更新 PhysicalTable 条目。查询优化器始终获取最新的映射以生成计划，使物理变更完全透明。每个映射条目都带有版本号和时间戳，用于历史回溯。

目录服务将元数据存储在关系数据库中，使用乐观锁以保证并发更新的一致性；生产环境中元数据查询延迟保持在毫秒级。

目录服务还管理**批次（Append）元数据**。每次摄取都会注册一个 Append 条目，记录批次名称（`_ai_append_name_`）、关联的 PhysicalTable 标识符、行数、摄取时间和源信息。这使得 `_ai_append_name_` 成为批次剪枝、增量回填调度和审计回溯的关键维度：对特定批次进行过滤的查询（例如 `WHERE _ai_append_name_ = 'cc'`）可以直接定位到相应的物理表子集，显著减少 I/O。

```
Listing 2: 特征定义模式（简化）
FeatureDefinition {
  inputColumns: [col_1, col_2, ...],
  outputColumns: [{
    name: <column_name>, type: <data_type>,
    analysisType: <semantic_type>,
    comment: <description>
  }, ...],
  defaultFeatExpression: <expr>,
  computeEngine: <engine_preference>,
  tablePath: <wide_table_path>,
  extraInfo: { hints: <config>,
    parallel: <N>, where_condition: <filter> }
}
```

#### 4.1.2 特征元数据与血缘

OmniTable 将特征视为一等元数据 [34]。完整的特征定义——计算逻辑、输入/输出依赖、运行时偏好和版本历史——原子地注册在目录服务中。这集中管理了传统上分散在多个代码库中的特征计算逻辑，并实现了自动化血缘追踪和依赖解析。

特征通过 `omni-cli add feature` 命令注册，使用结构化定义指定输入列、输出列（带有名称、类型和语义标注）、计算表达式、引擎偏好和可选的运行时提示（Listing 2）。

基于注册的定义，目录服务自动构建**列级依赖 DAG**。Figure 3 展示了 web 宽表的一个真实子图：`raw_data` → `html_parser` → `parsed_text`，后者扇出到 `lang_detect` 和 `text_length`；`quality_score` 依赖于 `parsed_text` 和 `detected_lang`；`math_recall` 依赖于 `parsed_text` 和 `quality_score`。DAG 以邻接表形式存储，每个节点记录其特征 ID、列 ID 和父列 ID。

**Figure 3：由目录服务自动构建的特征计算 DAG**

展示了 web 宽表上注册特征之间的列级依赖关系。

*(注：原图展示了依赖 DAG 结构，以下为文字描述)*

- **Base Col**: `raw_data`
- **html_parser** (CPU, UDF: html_to_text(), FC#312456)
  - 输入：`raw_data`
  - 输出：`parsed_text`
- **可融合：共享输入 parsed_text**
  - **lang_detect** (CPU, UDF: fasttext_lang(), FC#315789)
    - 输入：`parsed_text`
    - 输出：`detected_lang`
  - **text_length** (CPU, Expr: LENGTH(), FC#315792)
    - 输入：`parsed_text`
    - 输出：`char_count`
- **text_quality** (GPU, Model: QualityBert, FC#318901)
  - 输入：`parsed_text`
  - 输出：`quality_score`
- **math_recall** (GPU, Model: fasttext_math, FC#318903)
  - 输入：`parsed_text`
  - 输出：`math_score`

### 4.2 摄取服务

摄取服务通过声明式接口（`omni-cli submit`）将异构语料集成到逻辑宽表中。用户指定源类型、位置、目标宽表和列映射（例如 `body_text:raw_data`）。未映射的源列被忽略；缺失的逻辑列用 NULL 填充，以供后续回填。内部采用三阶段流水线处理源适配（格式解析和验证）、模式规范化和物理写入（列式组织用于批量加载，快速追加用于增量写入）。新宽表按需创建。

**`_ai_unique_id_`** 作为全局主键。默认策略使用确定性内容哈希（raw_data 的 MD5），提供无需协调的自然去重。当不需要内容去重时（例如 SFT 数据），可使用随机 UUID 策略。

摄取使用**先写后提交**语义：并行分片处理数据，然后服务原子地在目录服务中注册 Append 条目，记录批次名称、物理表、行数、源和映射。数据仅在提交后可见；失败触发回滚。`_ai_append_name_` 作为回填调度（§4.3）、查询剪枝（§4.4）和治理（§4.5）的调度粒度。在生产环境中，web 宽表已摄取超过 25 PB 的数据，涵盖 200 多个批次。

### 4.3 特征与执行引擎

特征与执行引擎将特征工程从手动的、逐表的流水线编排转变为对逻辑宽表的声明式操作。用户声明特征的计算逻辑；系统自动解析依赖、生成执行计划、将任务路由到异构后端，并管理容错。

#### 4.3.1 声明式特征生命周期

用户交互简化为两个操作：通过 `omni-cli add feature` 注册特征定义（§4.1），以及通过 `omni-cli add jobs` 提交回填计划。系统随后执行 Algorithm 1 中所示的四阶段流程。

**Algorithm 1：声明式特征回填**

```
输入：BackfillPlan P = {tablePath, {(a_i, c_j)}}; 目录服务中的 Feature DAG G
输出：计算的特征列；更新的目录服务元数据

/* 阶段 1：依赖解析 */
1  Q ← copy of P.pairs;
2  foreach (a_i, c_j) ∈ Q do
3      Ancestors ← G.transitiveClosure(c_j);
4      foreach f_k ∈ Ancestors do
5          if Catalog.status(a_i, f_k) ≠ Computed then
6              Q ← Q ∪ {(a_i, f_k)};
7  D ← topologicalSort(Q, G);

/* 阶段 2：物理计划生成 */
8  foreach (a_i, c_j) ∈ D in topological order do
9      (P_in, P_out) ← Catalog.resolvePhysical(a_i, c_j);
10     engine ← RouteEngine(c_j.computeEngine, c_j.mode);
11     params ← AdaptiveTune(c_j, a_i, engine);
12     T_ij ← buildTask(P_in, P_out, c_j.expr, engine, params);
13     if ∃ (a_i, c_m) ∈ D sharing P_in and engine then
14         T_ij ← fuseOperators(T_ij, T_im);

/* 阶段 3：调度执行 */
15 while ∃ unfinished node in D do
16     T_ij ← next ready task;
17     Dispatch T_ij with UDF-level fault tolerance;
18     if T_ij succeeds then
19         Write results; record checkpoint;
20     else
21         if retries < max then Re-enqueue;
22         else Mark Failed; log to ErrorTable;

/* 阶段 4：元数据提交 */
23 foreach completed T_ij do
24     Catalog.atomicUpdate(a_i, c_j): status, physicalMapping, lineage;
```

**阶段 1：依赖解析**。用户的回填计划通常只指定目标特征和批次（例如，在批次 `cc` 上计算 `math_recall`）。系统遍历特征 DAG 以收集传递闭包，检查每个前驱的计算状态，并自动扩展计划以包含所有未计算的依赖。形式化地，给定用户指定的回填目标集 P ⊆ A × C（append–column 对）和特征依赖 DAG G = (C, E)，最小闭包回填集为：

```
Q* = {(a_i, c_k) | (a_i, c_j) ∈ P, c_k ∈ Anc_G(c_j) ∪ {c_j},
                   status(a_i, c_k) ≠ Computed}  (1)
```

其中 Anc_G(c_j) 表示 c_j 在 G 中的所有祖先节点集合。对 Q* 进行拓扑排序，产生遵循依赖顺序的执行 DAG。

**阶段 2：物理计划生成**。对于 DAG 中的每个节点，系统通过目录服务解析输入/输出物理表，根据特征的 `computeEngine` 和算子特性选择执行引擎，并通过自适应调优（§4.3.3）设置资源参数。一个重要的优化是**算子融合**：当同一批次中的多个特征共享输入列和目标引擎（例如，`lang_detect` 和 `text_length` 都在 Spark 上读取 `parsed_text`）时，系统将它们合并为单个 SQL 任务，在一次扫描中计算多个输出列，在生产环境中减少了数倍的冗余 I/O。

**阶段 3：调度执行**。调度器根据拓扑顺序和用户指定的并发度分派就绪任务（所有父节点已完成）。每个任务都具有 UDF 级容错（§4.3.3）。成功时，写入结果并记录分区级检查点，支持中断后恢复。失败的任务重试至配置的限制；超过限制后，标记为失败并将详细信息记录到错误表。

**阶段 4：元数据提交**。完成后，系统为每个（append, column）对原子地更新目录服务：将状态设置为 Computed，注册输出物理映射，并记录血缘（特征 ID、版本、时间戳、引擎）。这将计算结果从临时输出转化为可查询、可追溯的资产。

#### 4.3.2 异构计算的智能路由

特征计算涵盖基于规则的统计（适合 CPU）、深度学习评分（需要 GPU）和具有复杂依赖的 Python UDF（例如 fastText [36]、BERT [27]）。用户在注册时声明 `--mode=cpu_only|gpu_only|all`；系统在运行时根据算子配置（UDF 依赖分析）、引擎能力（Spark/MaxCompute SQL [11] vs. GPU 推理）和集群负载 [15] 进行路由。在生产环境中，约 70% 的特征路由到 CPU 集群，约 20%（fastText/BERT）根据模型大小和资源条件动态放置，约 10%（例如 Qwen [70] PPL）路由到 GPU。用户无需关心引擎选择。

#### 4.3.3 弹性与容错

PB 级特征回填面临两种系统性风险：不当的资源配置导致 OOM（内存溢出）或资源浪费，以及坏数据（例如，极长的文本、编码）。

# Chunk 02 翻译稿（论文中段：系统架构与实验评估）

导致整批任务失败。OmniTable 通过自适应参数调优和 UDF 级容错解决了这两个问题。

**自适应参数调优**。引擎从两个信号计算资源参数。首先，启发式规则使用目录服务 (Catalog) 的统计信息（分区数、行数、数据量、平均记录大小）和特征概要：Python 模型加载会提高 Spark 的 `memoryOverhead`，而高分区数会调整 `mapper.split.size`。其次，**基于历史的优化** (History-Based Optimization, HBO) [58] 记录 CPU 时间、峰值内存、I/O 吞吐量、特征标识符和批次大小，然后从类似的历史运行中插值。这一策略提供了合理的冷启动参数，并随着历史数据的积累而改进；在生产环境中，它将新手用户的首次提交成功率从约 60% 提升至 90% 以上。

**UDF 级容错**。PB 级非结构化数据不可避免地包含坏记录，而一条这样的记录就可能导致包含数百万输入的 Spark 任务失败。OmniTable 为每次 UDF 调用包装了超时和内存检查。当 Python 发生 OOM、超时或未捕获异常时，系统会将该记录的 `_ai_unique_id_`、异常类型和堆栈摘要记录到错误表中，写入 NULL 值，然后继续执行。目录服务在完成后记录成功/失败计数和错误日志引用，而可配置的重试机制处理瞬态故障。自适应调优在提交前减少配置故障；UDF 级隔离在执行期间遏制数据故障。

## 4.4 探索服务 (Exploration Service)

探索服务弥合了逻辑统一的宽表视图与物理分布式存储之间的差距，处理混合工作负载：用于异常追踪的秒级点查询、用于特征分布分析的聚合查询，以及用于消融实验的高吞吐过滤导出（≥20 TB/小时）。它将用户对逻辑宽表的 SQL 查询转换为物理执行计划，并在三种互补的加速路径中进行选择。

### 4.4.1 逻辑查询转换与重写

查询优化器将用户对逻辑宽表的 SQL 转换为可在底层物理表族上执行的计划。由于逻辑列可能分布在多个物理表中（由于列拆分或基于批次的组织），转换涉及超越简单表名替换的多步推理。

优化器解析用户 SQL 以提取引用的列和谓词，然后向目录服务查询每列的物理位置。结果通常是基于 `_ai_unique_id_` 的多表 JOIN，加上跨批次的 UNION ALL。优化器随后应用标准重写规则：**谓词下推** (predicate pushdown) [47] 将过滤条件推入物理表扫描；**列裁剪** (column pruning) [1, 61] 仅读取所需列，避免对诸如 `raw_data` 等大型未使用列的 I/O；**批次裁剪** (batch pruning) 使用目录服务的 Append 元数据，在存在 `_ai_append_name_` 过滤条件时跳过无关批次的物理表。

经过这些优化后，优化器尝试匹配三种加速路径之一：用于 `_ai_unique_id_` 等值查找的全局 ID 索引（§4.4.2）、用于聚合查询的 OLAP 下推（§4.4.3），或用于多列过滤导出的物化视图匹配（§4.4.4）。

### 4.4.2 全局 ID 索引

样本追踪通过 `_ai_unique_id_` 检索完整记录，包括所有阶段数据和特征值。

如果没有索引，这需要对物理表进行全扫描，在 PB 级规模下需要数分钟。

OmniTable 使用分布式键值存储（HBase [4, 19]）在 `_ai_unique_id_` 上构建全局二级索引。每个条目将一个 ID 映射到其物理表标识符、分区路径和行组偏移量。索引构建是异步的：增量更新在成功的数据摄取或特征回填提交后触发，版本和覆盖信息在目录服务中维护。

当优化器检测到 `_ai_unique_id_` 上的等值过滤时，它路由到索引路径。索引服务以毫秒级延迟返回物理位置；系统仅读取目标行组，并并行从相关表中组装列。在生产环境中，索引覆盖超过 3000 亿条记录，单 ID 查询延迟为 5–15 秒。

### 4.4.3 分析查询下推到 OLAP

带有聚合的分析查询在过滤策略设计期间很常见，但在批处理引擎上速度较慢（数分钟到数小时）。OmniTable 维护一个 ClickHouse [55] 实例，基于查询模式分析增量同步频繁访问的特征列。下推是透明的：当优化器验证所有引用的列都已同步且具有足够的新鲜度时，它会重写查询并路由到 ClickHouse；否则回退到批处理引擎。在生产环境中，这将聚合响应时间从分钟级减少到秒级（约 100 倍）。

### 4.4.4 通过后台物化消除 JOIN

当查询列跨越三个或更多物理表时，运行时 JOIN 成为主要瓶颈——每次 JOIN 都涉及大规模扫描和昂贵的洗牌操作。对于过滤导出查询（通常涉及 10 个以上特征列），多表 JOIN 开销使吞吐量远低于 20 TB/小时目标。

OmniTable 通过后台物化 [30, 32, 33] 消除运行时 JOIN。自治治理服务在查询日志中记录列共现情况，并定期构建共现频率矩阵 [52]。当列组合超过频率阈值且跨越多个物理表时，它就成为物化候选。服务在 `_ai_unique_id_` 上预先连接这些列到物化宽表中，并在目录服务中原子性地注册其元数据（覆盖的列、批次范围、版本）。

在查询时，优化器检查物化视图是否完全覆盖所需列。如果是，查询被重写为单表扫描，消除所有 JOIN。对于部分覆盖，优化器评估使用视图是否减少 JOIN（例如，从三次减少到一次），并相应选择混合路径。

物化视图通过目录服务变更事件触发的增量刷新来维护；延迟刷新通过补偿查询处理未覆盖的增量，并通过 UNION ALL 合并。在生产环境中，约 80% 的过滤导出查询引用 15–20 个特征列，跨越 3–5 个物理表；经过物化后，这些查询减少到单表扫描，延迟改善 3–5 倍，吞吐量超过 20 TB/小时。

## 4.5 自治治理服务 (Autonomous Governance Service)

如果没有持续维护，PB 级连续写入和不断增长的列数不可避免地会降低性能：小文件会降低扫描效率 [29]，列数达到引擎限制 [61]，分区倾斜导致长尾查询。自治治理服务通过自动化的后台优化解决这些挑战，与前端操作隔离。

### 4.5.1 事务一致性保证

所有后端优化遵循三阶段的 **准备-执行-提交** (Prepare-Execute-Commit) 协议 [13]。在准备阶段，服务从目录服务获取 PhysicalTableGroup 粒度的排他锁；如果目标正在被前端写入占用，优化将被推迟。前端读取不持有排他锁，但在查询开始时获得一致的元数据快照，确保正在运行的查询不受并发后端变更的影响 [3]。

在执行阶段，物理重组（合并、拆分、物化）将新文件写入暂存区，而不修改现有文件。在提交阶段，服务原子性地更新目录服务：注册新物理文件、更新逻辑到物理的映射，并标记旧文件以供回收。新布局仅在成功提交后可见；后续查询自动使用优化后的布局。故障触发元数据回滚和暂存清理。

### 4.5.2 动态存储布局优化

物理布局通过三种机制持续适应数据增长、特征演化和查询模式变化（图 4）。

**行拆分** (Row Splitting)。当物理分区超过阈值（例如，5 亿行或 500 GB）时，系统根据 `_ai_unique_id_` 哈希范围将其划分为 𝑁 个子分区。目录服务记录每个子分区的范围，为基于 ID 的查询启用精确分区裁剪，并为全扫描提高并行度。

**列拆分** (Column Splitting)。当逻辑列数接近存储引擎限制（例如，MaxCompute 的约 1200 列）时，治理服务根据查询日志的访问频率对列进行分组。低频特征列被迁移到辅助物理表（列分片 Column Shards），仅包含 `_ai_unique_id_` 和迁移的列。主表保留高频和核心列。目录服务更新逻辑到物理的映射；仅涉及高频列的查询无需 JOIN。在生产环境中，web 宽表的 800 多个逻辑列分布在 4–6 个物理表中，每个表包含 200–300 列。

**小文件压实** (Small-File Compaction)。来自摄取和回填的仅追加写入会累积小文件。后台压实服务定期扫描文件大小分布，并在超过阈值时触发合并（例如，每个分区 >1000 个文件或 >50% 文件小于 64 MB）。压实任务读取小文件，按 `_ai_unique_id_` 重新排序数据，并写入最佳大小的文件（256 MB–1 GB），采用列式编码和压缩 [28]。OmniTable 使用分层压实策略 [46]：对热分区进行每日轻量级合并，对冷分区进行每周深度合并，在合并收益与资源成本之间取得平衡（生产环境中约占集群资源的 5–8%）。

---

**图 4：自治治理流程**：观察布局痛点，决定优化策略，执行后台物理演化（物化、拆分、压实），并通过优化器重写加速查询。

```
逻辑 OmniTable（统一宽表视图）
_ai_unique_id_    _ai_append_name_    Raw/Processed/     Feature_1    Feature_N    …
  (全局主键)           (批次)          Trainable Data

逻辑统一的宽表，物理分离并持续优化

1. 观察：在线查询与"之前"计划
   在线查询逻辑 OmniTable               查询规划器
   SELECT …                                        布局痛点
   WHERE lang='zh'              500M+ 行              small     skew      wide
   AND quality>0.8                  ⨝        ⨝        files   partition  schema
                                                               1000+ 列

2. 决策：统一遥测与治理策略
   query logs  column co-access  partition stats
                                    自治治理策略
                                                      hot column set
                                                      row hotspot
                                                      small files

3. 执行：后台物理演化
   A) 物化                          B) 动态布局优化
   PT_main    异步后台物化    MV_hot     行拆分: id hash shards [0-33%) [33-66%) [66-100%)
   PT_feat_A    预连接作业    (id+高频     列拆分: > 1000 cols → (id+高频列) (id+冷列)
   PT_feat_B                  特征)       压实: 小文件 → 更快扫描
                JOIN消除

4. 加速：优化器重写与"之后"计划
   批量导出                匹配MV元数据
   SELECT …       查询优化器    Catalog    单表扫描，所有JOIN消除
   WHERE lang='zh'
   AND quality>0.8

   点查询                        过滤 _ai_unique_id_ / _ai_append_name_ 选择分区分片
   WHERE id='9f2a…'             回退：部分MV覆盖 → 增量join + UNION ALL
```

---

## 5 实验评估 (EXPERIMENTAL EVALUATION)

### 5.1 实验设置

**数据集和生产环境**。所有实验均在 OmniTable 的真实生产部署上进行。表 1 总结了核心数据资产。web 宽表是最大的，覆盖 13 个来源（Common Crawl、内部爬虫、授权第三方语料库等），超过 25 PB、3000 亿条以上记录、800 多个逻辑列（200 多个注册特征）、6 个物理表和 200 多个摄取批次。code（代码）、pdf（PDF）和 post_sft（SFT）宽表涵盖其余主要数据类型，管理总计超过 35 PB 的数据。

**工作负载特征**。我们评估三组工作负载：(1) 治理批处理任务（摄取、特征回填、故障恢复）；(2) 探索性查询（点查找、过滤导出、聚合统计）；(3) 可扩展性压力测试。web 上的 200 多个特征约 70% 是适合 CPU/Spark [71, 73] 的轻量级 SQL/规则 UDF，约 20% 是基于 CPU 的模型推理 UDF（fastText [36]、BERT [27]），约 10% 是 GPU 密集型算子（Qwen [70] PPL）。

**表 1：实验中使用的核心数据资产**

| 表        | 记录数   | 大小   | 逻辑列 | 物理表 | 批次  |
|-----------|---------|--------|--------|--------|-------|
| web       | 3000亿+ | 25 PB  | 800+   | 6      | 200+  |
| code      | 34亿    | 3.8 PB | 350    | 4      | 85    |
| pdf       | 18亿    | 5.2 PB | 280    | 3      | 62    |
| post_sft  | 2.1亿   | 0.8 PB | 120    | 3      | 45    |
| **总计**  | **3050亿+** | **35 PB** | **—** | **16** | **392+** |

**硬件**。CPU 侧：MaxCompute/Spark 混合集群，约 12,000 个节点（每个 64 核 CPU、256 GB RAM）。GPU 侧：约 300 张 NVIDIA L20 显卡（48 GB VRAM）。存储：MaxCompute 仓库和 OSS 对象存储，使用 Parquet [5] 列式格式。目录服务：高可用 MySQL 集群。ID 索引：HBase [4] 集群。OLAP：ClickHouse [55] 集群。除非另有说明，Spark 任务参数由自适应调优自动设置。

**基线（传统工作流）**。我们定义了一个复制 OmniTable 之前生产工作流的基线（§2）：(1) 数据组织在独立的 MaxCompute 表中，没有统一模式；(2) 通过可视画布上的手动流程编排进行特征工程；(3) 通过手动编写的多表 JOIN 进行跨数据集查询；(4) 通过工程师经验进行任务调优。效率数据来自历史任务记录和操作日志；为公平起见，每次故障允许一次手动重试。此比较针对工作流级协调成本——定位表、连接流程、诊断故障和重新提交作业的开销——这与 Data-Juicer [21] 或 Delta Lake [9] 等系统中的计算级优化是正交的。每个子系统的性能在 §5.3–5.5 中单独验证。

**消融实验（OmniTable-NoGov）**。为了隔离自治治理的贡献，我们禁用后台压实、行拆分和列拆分，仅保留逻辑查询转换和基本裁剪。这量化了 PB 级规模下物理布局演化的必要性（§5.3）。

**方法论**。所有时间结果为三次运行的中位数。探索性查询在相同时间窗口内以固定并发度（20）重放；误差条显示跨运行变化。

### 5.2 端到端数据策展效率

我们在真实 SFT 数据处理场景中比较 OmniTable 和传统工作流：从 8 个来源收集指令数据，计算 12 个特征（9 个 CPU UDF、3 个 GPU 推理），涵盖质量评分、安全合规和领域分类，并导出高质量子集用于消融实验。此场景涵盖所有三个阶段——摄取、特征回填和过滤导出。输入批次和过滤阈值固定，以确保相同的业务目标。

**传统工作流**。摄取需要约 2 天来定位 8 个源表、编写转换脚本和复制数据。特征回填是主要瓶颈，需要约 9.5 天：工程师在编排画布上配置 12 个特征节点 × 8 个表（约 96 个节点），反复处理由不当参数或坏数据导致的故障。由于没有 UDF 级容错，单个异常记录就会导致整个 TB 级批次失败，触发昂贵的调查-重试循环。过滤导出需要约 2.5 天，手动编写跨 8 个结果表的多路 JOIN。总计：约 14 天，约 45 个手动步骤，24 个流程，35 个物理表。

**OmniTable**。摄取通过 8 条 `omni-cli submit` 命令需要约 0.5 天。特征回填需要约 1.7 天：注册 12 个特征定义后，单个回填计划触发自动依赖解析、异构引擎路由、自适应调优和 UDF 级容错——无需手动流程编排。算子融合将共享输入列的特征合并到单个 SQL 任务中。过滤导出通过对逻辑宽表的单个 SQL 查询需要约 0.3 天，具有自动物化视图匹配。总计：约 2.5 天，约 12 个手动步骤，10 条命令，1 个逻辑宽表。

**结果**。图 5 显示 OmniTable 相比传统工作流实现了 5.6 倍的端到端加速。特征回填阶段贡献了最大收益（9.5 天 → 1.7 天，5.6 倍），这得益于声明式生命周期管理消除了逐表编排，以及自适应容错消除了手动故障恢复。手动步骤减少 73.3%（45 → 12），流程减少 58.3%（24 → 10），工程师从通宵监控流程中解放出来。

---

**图 5：端到端 SFT 数据策展对比**。(a) 按阶段划分的执行时间：OmniTable 实现 5.6 倍加速（14.0 天 → 2.5 天）。(b) 手动操作步骤减少 73%。(c) 独立流程/脚本减少 58%。

---

### 5.3 PB 级性能和可扩展性

本节评估随着数据量和模式宽度增长的查询性能，验证自治治理（压实、行拆分、列拆分）的有效性。我们比较 OmniTable、OmniTable-NoGov 和传统工作流。

**实验设计**。在 web 上进行两个受控实验：(1) **数据量可扩展性**：固定的 15 列过滤导出查询，在 12 个特征列上有 8 个谓词；通过选择不同批次组合，数据覆盖从 1 TB 变化到 25 PB。(2) **模式宽度可扩展性**：固定约 2 PB 覆盖；通过添加轻量级特征，逻辑列从 200 增加到 2500；固定的 10 列交互式过滤查询返回 1000 行，确保无论总列数如何，查询列集都是恒定的。

**数据量可扩展性**（图 6a）。OmniTable 在 1 TB 到 25 PB 范围内保持了 18–23 TB/小时的稳定吞吐量，这得益于三种机制的协同作用：小文件压实使文件保持在 256 MB–1 GB 的最佳范围内以实现顺序 I/O；通过目录服务元数据的批次裁剪跳过无关物理表；行拆分限制每个分区大小以实现线性并行扩展。

OmniTable-NoGov 在 1 PB 以下显示相当的吞吐量，但之后急剧下降：在 5 PB 时约 10 TB/小时（与 OmniTable 相比 3.2 倍差距），在 25 PB 时约 5 TB/小时，这是由于累积的小文件降低 I/O，以及未拆分的分区造成长尾任务。传统工作流降级最严重（25 PB 时约 2 TB/小时，比 OmniTable 慢 9.5 倍），因为跨表查询需要运行时多路 JOIN，洗牌成本随数据量线性增长。

**模式宽度可扩展性**（图 6b）。启用列拆分后，随着列数从 200 增长到 2500，OmniTable 的 P95 延迟从约 25 秒增加到约 38 秒（1.53 倍）——值得注意的是，它跨越了 MaxCompute 约 1200 列的物理限制，没有性能不连续性。列拆分根据访问频率自动将低频列迁移到辅助表；由于固定查询仅涉及驻留在主表中的高频列，它通过单表扫描完成，无需 JOIN。

OmniTable-NoGov 在 800 列以下显示相似延迟，但在引擎限制附近表现出急剧降级：P95 在 1000 列时上升到约 55 秒，在 1500 列时约 110 秒（约 3 倍于 OmniTable）。超过 1200 列后，一些查询由于超过物理列限制而完全失败，需要手动重新设计表。

**总结**。OmniTable 在数据量（1 TB → 25 PB）的四个数量级和超过引擎物理列限制约 2 倍（200 → 2500 列）的范围内展示了稳定的性能。消融研究证实自治治理是不可或缺的：没有它，PB 级规模时吞吐量降低超过 3 倍，模式增长在接近引擎限制时导致性能悬崖和查询失败。

---

**图 6：可扩展性评估**。(a) 过滤导出吞吐量 vs. 数据量（1 TB–25 PB）。OmniTable 保持 18–23 TB/小时；OmniTable-NoGov 在 1 PB 以上降级；传统工作流在 25 PB 时降至约 2 TB/小时（慢 9.5 倍）。(b) P95 查询延迟 vs. 逻辑列数（200–2500）。OmniTable 的列拆分透明地跨越约 1200 列引擎限制（全范围 1.53 倍）；NoGov 在 1500 列时遇到约 3 倍性能悬崖，超过此值后查询失败。

---

### 5.4 引擎智能与弹性

本节通过在 web 上的作业级受控实验量化执行引擎的三个关键机制。所有结果为三次重复的中位数；资源消耗以 CPU Hours（核心数 × 小时）衡量，包括重试开销。

**实验 1：算子融合**。我们在 Common Crawl 批次（约 2.5 PB、3000 亿条以上记录）上选择了 8 个共享 `parsed_text` 输入的 CPU/Spark 特征，涵盖文本长度、语言检测、n-gram 重复、URL-内容比、数字比例、垃圾字符标志和内容 MD5。Fusion-Off 生成 8 个独立任务，每个扫描 `parsed_text`；Fusion-On 将它们合并到单个任务中，在一次扫描中生成 8 列。如图 7(a–b) 所示，Fusion-On 将总 CPU Hours 减少 55.9%（42K → 18.5K），I/O 读取从 27.3K 降至 7.4K CPU Hours（8 次扫描 → 1 次扫描）。端到端时间从 38 小时减少到 14 小时（2.7 倍加速）。

**实验 2：UDF 级故障转移**。我们在 500 GB 批次（约 6 亿条记录）上回填 fastText [36] math-recall 特征 `math_recall_v4`，该批次包含约 31K 条异常记录（0.005%），由于极长文本或编码错误而触发 OOM。我们比较了三种配置（表 2）：Failover-On 一次完成 99.995% 的记录（约 6.2 小时，零人工干预），将 31,247 条异常记录到错误表。Failover-Off 完全失败。传统工作流需要 3 次手动调查-移除-重新提交循环（总计约 52 小时，包括约 18 小时人工工作）。这表明即使在 0.005% 的异常率下，任务级故障粒度也会造成高度不对称的成本；记录级隔离消除了这一点。

**表 2：math_recall_v4 上的 UDF 级故障转移对比（500 GB，约 6 亿条记录，0.005% 时约 31K 条异常）**

| 配置          | 成功率         | 正常记录 | 异常记录         | 时间    | 人工干预 |
|--------------|---------------|---------|-----------------|---------|---------|
| 传统工作流    | 0%→100%       | 6 亿    | 约 31K（移除）   | 约 52h  | 3 轮    |
| Failover-Off | 0%（失败）     | 0       | —               | 失败    | ≥1      |
| Failover-On  | 100%（一次通过）| 5.9997亿 | 31,247（已记录） | 约 6.2h | 0       |

**实验 3：自适应调优**。我们在三个批次大小上回填 `quality_score`（基于 BERT [27]，约 350 MB 模型，对 `memoryOverhead` 敏感）：50 GB、500 GB 和 2 TB。我们比较了 Default（Spark 默认值）、Adaptive（OmniTable 自动调优）和 Expert（经验丰富的工程师手动调优）。指标为标准化任务成本 = CPU Hours × (1 + 重试次数)，Expert 标准化为 1.0。

如图 7(c) 所示，Adaptive 在所有大小上实现 100% 首次提交成功，成本在 Expert 的 5% 以内。Default 在 ≥500 GB 时失败（OOM）。在 500 GB 时，Adaptive (0.97) 略优于 Expert (1.0)，因为 HBO 插值产生的参数比人类专家的保守余量更紧密。渐进策略对冷启动使用启发式规则（根据数据分析增加 `memoryOverhead`），对热启动使用 HBO。

**综合效果**。在 §5.2 的 SFT 场景中（特征回填节省 7.8 天），三种机制贡献了互补的节省：算子融合节省约 1.5 天的 I/O 开销；UDF 容错避免约 2–3 天的调查-重试循环；自适应调优消除约 1–2 天的参数相关故障。这些部分重叠，总计约 5–6.5 天；其余来自调度改进。

---

**图 7：执行评估**。(a) CPU Hours 分解：Fusion-On 将总 CPU Hours 减少 55.9%（扫描：8× → 1×）。(b) 端到端时间：2.7 倍加速（38h → 14h）。(c) 跨批次大小的自适应调优标准化任务成本（Expert = 1.0）；Default 在 2 TB 时失败（OOM）。插图：首次提交成功率。

---

### 5.5 混合加速数据探索

本节评估探索服务在 web（25 PB、3000 亿条以上记录、800 多个逻辑列、6 个物理表）上的三种互补加速技术。所有查询以并发度 20 重放；结果为三次运行的中位数。

**点查询性能**（图 8a）。启用全局 ID 索引后，通过 `_ai_unique_id_` 的单记录查找实现 P50 延迟 8.3 秒，P99 延迟 14.7 秒。没有索引时，系统必须扫描所有可能包含目标 ID 的物理表，产生 P50 184 秒和 P99 612 秒以上——加速 22.2 倍（P50）到 41.6 倍以上（P99）。即使在 P99，完整的逻辑行（800 多列）也在 15 秒内返回，将异常回溯从批处理提交转变为交互式查询。

**分析查询加速**（图 8b）。OLAP 下推到 ClickHouse [55] 在四个代表性查询（单列 COUNT、两列 GROUP BY、过滤 COUNT、多列聚合）上实现 94–154 倍加速，将响应时间从分钟级减少到 10 秒以内。ClickHouse 的稀疏索引裁剪在过滤查询上产生最高加速。覆盖约 30 个高频列；未同步的查询回退到 Spark。

**过滤导出加速**（图 8c）。后台物化视图随着查询跨越更多物理表而显示递增收益。S1（5 列过滤，2 表）：MV-Off 实现 14.3 TB/小时（单次 JOIN，可接受的洗牌成本）；MV-On 达到 22.6 TB/小时（1.6 倍）。S2（10 列，3 表）：MV-Off 由于级联 JOIN 降至 8.7 TB/小时；MV-On 保持 21.4 TB/小时（2.5 倍）。S3（15 列，4 表）：MV-Off 降至 4.8 TB/小时，远低于 20 TB/小时目标；MV-On 将查询重写为单表扫描，维持 20.1 TB/小时（4.2 倍）。物化视图收益与消除的 JOIN 数量正相关；典型消融实验查询（10–15 个特征列）落在 S2–S3 范围内，使物化视图对于满足吞吐量目标至关重要。

**协同效应**。三种技术覆盖互补的查询模式：ID 索引用于点查找（秒级延迟）、OLAP 下推用于聚合分析（秒级响应）、物化视图用于多列过滤导出（≥20 TB/小时）。查询优化器自动选择最佳路径。总体而言，它们将 §5.2 的 SFT 场景中的数据过滤阶段从 2.5 天减少到约 0.3 天，涵盖从异常识别到分布分析再到数据导出的完整查询链。

---

**图 8：数据探索的混合加速**。(a) 点查找延迟 CDF：全局 ID 索引实现 P50 = 8.3s vs. 184s 全扫描（22.2 倍），P99 = 14.7s vs. 612s+（41.6 倍+）。(b) 分析查询响应时间（对数刻度）：OLAP 下推到 ClickHouse 实现 94–154 倍加速，全部在 10 秒内。(c) 过滤导出吞吐量：物化视图消除运行时 JOIN，实现 1.6–4.2 倍加速并在各场景中维持 ≥20 TB/小时。

---

## 6 经验教训 (LESSONS LEARNED)

**记录级容错不可妥协**。在 UDF 级隔离之前，30–40% 的工程时间花在故障调查上。数十亿条记录中的单个畸形记录常规性地导致整个多 TB 作业失败。每记录包装的 3–5% 执行开销消除了我们最昂贵的人工干预类别。

**自治治理是生存必需，而非可选**。我们最初将后台压实和拆分推迟为"锦上添花"。三个月内，小文件累积使查询延迟降低 3–5 倍，列增长达到引擎限制。如果没有持续的物理布局演化，PB 级连续写入系统在几周内就会变得无法使用。

**采用胜过能力，如果工程师不愿改变习惯**。算法工程师的生活就是 SQL：他们的本能是启动另一个表并编写另一个查询。要求他们提前放弃这种习惯是一场必败之战。相反，我们在他们所在的地方与他们会面：逻辑宽表使用纯 SQL；特征模板库让他们在几分钟内注册新特征，而不是连接新流程；血缘记录是可查询的表，因此审计感觉与 SELECT 结果没有什么不同。只有在这些痛点消失后，更深层次的好处——自动依赖解析、异构路由、自治治理——才变得可见。一个在交付价值之前要求改变工作流程的系统将被绕过，而不是被采用。

## 7 相关工作 (RELATED WORK)

**湖仓架构** (Lakehouse Architecture)。Delta Lake [9]、Apache Iceberg [7] 和 Apache Paimon [8] 在数据湖上提供 ACID、时间旅行和模式演化；OmniTable 可以被视为此类存储之上的可重用层。湖仓系统主要以表为中心，不将列/UDF 依赖 DAG 和算子感知的 CPU/GPU 路由视为一等公民生命周期对象。OmniTable 通过目录服务管理的特征元数据、依赖闭包、路由和自治布局优化 [10] 针对这些 LLM 特定需求。

**特征存储** (Feature Store)。Feast [57]、Tecton [62] 和 Hopsworks [24] 管理机器学习特征，重点是预计算结构化特征的低延迟在线服务。OmniTable 解决了不同的问题：通过 CPU/GPU 路由在原始非结构化文本上进行 PB 级 UDF 定义特征回填，在整个数据生命周期中进行治理。这些设置足够不同，以至于不存在共享基准；定量比较会将计算效率与编排开销混为一谈。

**数据编排与转换**。dbt [23] 和 Apache Airflow [6] 在表和任务粒度上操作，没有特定领域的自动化（依赖解析、异构路由、UDF 级容错、自适应调优）。OmniTable 将操作提升到逻辑宽表上的行和列，并内置这些能力。

**LLM 数据处理框架**。Data-Juicer [21]、RedPajama [67]、Dolma [60] 和 SmallPond [26] 为 LLM 数据清洗提供算子库，但遵循流程范式，没有统一的跨数据集管理。OmniTable 在不同层面运作：它在算子库之上提供编排、治理和存储抽象，是互补而非竞争关系——它们的算子可以直接注册为 OmniTable UDF。

**机器学习生命周期与数据管理**。TFX [12]、Polyzotis 等人 [51]、Whang 等人 [69] 和 Snorkel [53] 激发了以数据为中心的视角，但没有提供 OmniTable 为 PB 级 LLM 场景贡献的统一存储抽象、声明式特征回填或自治治理。

## 8 结论与未来工作 (CONCLUSION AND FUTURE WORK)

OmniTable 通过**逻辑统一、物理分离**解决 PB 级 LLM 数据治理中的异构性、规模、敏捷性和可追溯性问题。它结合了统一的宽表抽象、声明式特征生命周期管理、自适应执行引擎和混合加速，将探索延迟从分钟级减少到秒级，同时维持 ≥20 TB/小时的导出吞吐量。在生产环境中，OmniTable 管理超过 35 PB 的 LLM 训练数据，将治理周期从约 14 天减少到约 2.5 天（5.6 倍）。

未来方向包括智能数据推荐以闭合以数据为中心的 AI 循环 [53, 69]、批流统一以实现近实时特征计算 [18]，以及具有生成血缘跟踪的合成数据治理。
# 参考文献

REFERENCES

[1] D. J. Abadi, S. R. Madden, and N. Hachem. 2008. Column-Stores vs. Row-Stores: How Different Are They Really?. In Proceedings of the 2008 ACM SIGMOD International Conference on Management of Data. 967–980.

[2] J. Achiam, S. Adler, S. Agarwal, L. Ahmad, I. Akkaya, F. L. Aleman, D. Almeida, J. Altenschmidt, S. Altman, S. Anadkat, et al. 2023. GPT-4 Technical Report. arXiv preprint arXiv:2303.08774 (2023).

[3] R. Agrawal, M. J. Carey, and L. W. McVoy. 1987. The Performance of Alternative Strategies for Dealing with Deadlocks in Database Management Systems. IEEE Transactions on Software Engineering 12 (1987), 1348–1363.

[4] Apache Software Foundation. 2008. Apache HBase Reference Guide. Retrieved July 6, 2026 from https://hbase.apache.org

[5] Apache Software Foundation. 2013. Apache Parquet. Retrieved July 6, 2026 from https://parquet.apache.org

[6] Apache Software Foundation. 2015. Apache Airflow. Retrieved July 6, 2026 from https://airflow.apache.org

[7] Apache Software Foundation. 2018. Apache Iceberg: An Open Table Format for Huge Analytic Datasets. Retrieved July 6, 2026 from https://iceberg.apache.org

[8] Apache Software Foundation. 2023. Apache Paimon: A Streaming Data Lake Platform. Retrieved July 6, 2026 from https://paimon.apache.org

[9] M. Armbrust, T. Das, L. Sun, B. Yavuz, S. Zhu, M. Murthy, J. Torres, H. Van Hovell, A. Ionescu, A. Łuszczak, et al. 2020. Delta Lake: High-Performance ACID Table Storage over Cloud Object Stores. Proceedings of the VLDB Endowment 13, 12 (2020), 3411–3424.

[10] M. Armbrust, A. Ghodsi, R. Xin, M. Zaharia, et al. 2021. Lakehouse: A New Generation of Open Platforms that Unify Data Warehousing and Advanced Analytics. In Proceedings of CIDR, Vol. 8. 28.

[11] M. Armbrust, R. S. Xin, C. Lian, Y. Huai, D. Liu, J. K. Bradley, X. Meng, T. Kaftan, M. J. Franklin, A. Ghodsi, et al. 2015. Spark SQL: Relational Data Processing in Spark. In Proceedings of the 2015 ACM SIGMOD International Conference on Management of Data. 1383–1394.

[12] D. Baylor, E. Breck, H.-T. Cheng, N. Fiedel, C. Y. Foo, Z. Haque, S. Haykal, M. Ispir, V. Jain, L. Koc, et al. 2017. TFX: A TensorFlow-Based Production-Scale Machine Learning Platform. In Proceedings of the 23rd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining. 1387–1395.

[13] P. A. Bernstein and N. Goodman. 1981. Concurrency Control in Distributed Database Systems. Comput. Surveys 13, 2 (1981), 185–221.

[14] BigScience Workshop, T. Le Scao, A. Fan, C. Akiki, E. Pavlick, S. Ilić, D. Hesslow, R. Castagné, A. S. Luccioni, F. Yvon, et al. 2022. BLOOM: A 176B-Parameter Open-Access Multilingual Language Model. arXiv preprint arXiv:2211.05100 (2022).

[15] C. Binnig, A. Crotty, A. Galakatos, T. Kraska, and E. Zamanian. 2015. The End of Slow Networks: It's Time for a Redesign. arXiv preprint arXiv:1504.01048 (2015).

[16] A. Z. Broder. 1997. On the Resemblance and Containment of Documents. In Proceedings. Compression and Complexity of SEQUENCES 1997. IEEE, 21–29.

[17] T. B. Brown, B. Mann, N. Ryder, M. Subbiah, J. Kaplan, P. Dhariwal, A. Neelakantan, P. Shyam, G. Sastry, A. Askell, et al. 2020. Language Models are Few-Shot Learners. Advances in Neural Information Processing Systems 33 (2020), 1877–1901.

[18] P. Carbone, A. Katsifodimos, S. Ewen, V. Markl, S. Haridi, and K. Tzoumas. 2015. Apache Flink: Stream and Batch Processing in a Single Engine. The Bulletin of the Technical Committee on Data Engineering 38, 4 (2015).

[19] F. Chang, J. Dean, S. Ghemawat, W. C. Hsieh, D. A. Wallach, M. Burrows, T. Chandra, A. Fikes, and R. E. Gruber. 2008. Bigtable: A Distributed Storage System for Structured Data. ACM Transactions on Computer Systems (TOCS) 26, 2 (2008), 1–26.

[20] M. S. Charikar. 2002. Similarity Estimation Techniques from Rounding Algorithms. In Proceedings of the 34th Annual ACM Symposium on Theory of Computing (STOC). 380–388.

[21] D. Chen, Y. Huang, Z. Ma, H. Chen, X. Pan, C. Ge, D. Gao, Y. Xie, Z. Liu, J. Gao, et al. 2024. Data-Juicer: A One-Stop Data Processing System for Large Language Models. In Companion of the 2024 International Conference on Management of Data. 120–134.

[22] A. Chowdhery, S. Narang, J. Devlin, M. Bosma, G. Mishra, A. Roberts, P. Barham, H. W. Chung, C. Sutton, S. Gehrmann, et al. 2023. PaLM: Scaling Language Modeling with Pathways. Journal of Machine Learning Research 24, 240 (2023), 1–113.

[23] C. Cyr and D. Dorsey. 2023. Introduction to dbt. In Unlocking dbt: Design and Deploy Transformations in Your Cloud Data Warehouse. Springer, 1–40.

[24] J. de la Rúa Martínez, F. Buso, A. Kouzoupis, A. A. Ormenisan, S. Niazi, D. Bzhalava, K. Mak, V. Jouffrey, M. Ronström, R. Cunningham, et al. 2024. The Hopsworks Feature Store for Machine Learning. In Companion of the 2024 International Conference on Management of Data. 135–147.

[25] J. Dean and S. Ghemawat. 2008. MapReduce: Simplified Data Processing on Large Clusters. Commun. ACM 51, 1 (2008), 107–113.

[26] DeepSeek. 2025. SmallPond: A Lightweight Data Processing Framework Built on DuckDB and 3FS. Retrieved July 6, 2026 from https://github.com/deepseek-ai/smallpond

[27] J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova. 2019. BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding. In Proceedings of the 2019 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long and Short Papers). 4171–4186.

[28] A. Elgohary, M. Boehm, P. J. Haas, F. R. Reiss, and B. Reinwald. 2016. Compressed Linear Algebra for Large-Scale Machine Learning. Proceedings of the VLDB Endowment 9, 12 (2016), 960–971.

[29] S. Ghemawat, H. Gobioff, and S.-T. Leung. 2003. The Google File System. In Proceedings of the 19th ACM Symposium on Operating Systems Principles (SOSP). 29–43.

[30] J. Goldstein and P.-Å. Larson. 2001. Optimizing Queries Using Materialized Views: A Practical, Scalable Solution. ACM SIGMOD Record 30, 2 (2001), 331–342.

[31] A. Grattafiori, A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Vaughan, et al. 2024. The Llama 3 Herd of Models. arXiv preprint arXiv:2407.21783 (2024).

[32] A. Gupta, I. S. Mumick, et al. 1995. Maintenance of Materialized Views: Problems, Techniques, and Applications. IEEE Data Engineering Bulletin 18, 2 (1995), 3–18.

[33] A. Y. Halevy. 2001. Answering Queries Using Views: A Survey. The VLDB Journal 10, 4 (2001), 270–294.

[34] P. Helland. 2015. Immutability Changes Everything. Commun. ACM 59, 1 (2015), 64–70.

[35] J. Hoffmann, S. Borgeaud, A. Mensch, E. Buchatskaya, T. Cai, E. Rutherford, D. de Las Casas, L. A. Hendricks, J. Welbl, A. Clark, et al. 2022. Training Compute-Optimal Large Language Models. arXiv preprint arXiv:2203.15556 10 (2022).

[36] A. Joulin, E. Grave, P. Bojanowski, and T. Mikolov. 2017. Bag of Tricks for Efficient Text Classification. In Proceedings of the 15th Conference of the European Chapter of the Association for Computational Linguistics: Volume 2, Short Papers. 427–431.

[37] S. Kandel, A. Paepcke, J. Hellerstein, and J. Heer. 2011. Wrangler: Interactive Visual Specification of Data Transformation Scripts. In Proceedings of the SIGCHI Conference on Human Factors in Computing Systems. 3363–3372.

[38] J. Kaplan, S. McCandlish, T. Henighan, T. B. Brown, B. Chess, R. Child, S. Gray, A. Radford, J. Wu, and D. Amodei. 2020. Scaling Laws for Neural Language Models. arXiv preprint arXiv:2001.08361 (2020).

[39] H. Laurençon, L. Saulnier, T. Wang, C. Akiki, A. Villanova del Moral, T. Le Scao, L. Von Werra, C. Mou, E. González Ponferrada, H. Nguyen, et al. 2023. The BigScience ROOTS Corpus: A 1.6TB Composite Multilingual Dataset. arXiv preprint arXiv:2303.03915 (2023).

[40] K. Lee, D. Ippolito, A. Nystrom, C. Zhang, D. Eck, C. Callison-Burch, and N. Carlini. 2022. Deduplicating Training Data Makes Language Models Better. In Proceedings of the 60th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers). 8424–8445.

[41] Q. Li, Q. Xiang, Y. Wang, H. Song, R. Wen, W. Yao, Y. Dong, S. Zhao, S. Huang, Z. Zhu, H. Wang, S. Liu, L. Chen, Z. Wu, H. Qiu, D. Liu, G. Tian, C. Han, S. Liu, Y. Wu, Z. Luo, Y. Shao, J. Wu, Z. Cao, Z. Wu, J. Zhu, J. Wu, J. Shu, and J. Wu. 2023. More Than Capacity: Performance-oriented Evolution of Pangu in Alibaba. In 21st USENIX Conference on File and Storage Technologies (FAST 23). USENIX Association, Santa Clara, CA, 331–346.

[42] A. Liu, B. Feng, B. Xue, B. Wang, B. Wu, C. Lu, C. Zhao, C. Deng, C. Zhang, C. Ruan, et al. 2024. DeepSeek-V3 Technical Report. arXiv preprint arXiv:2412.19437 (2024).

[43] Y. Liu, J. Cao, C. Liu, K. Ding, and L. Jin. 2025. Datasets for Large Language Models: A Comprehensive Survey. Artificial Intelligence Review 58, 12 (2025), 403.

[44] S. Longpre, R. Mahari, A. Chen, N. Obeng-Marnu, D. Sileo, W. Brannon, N. Muennighoff, N. Khazam, J. Kabbara, K. Perisetla, et al. 2024. A Large-Scale Audit of Dataset Licensing and Attribution in AI. Nature Machine Intelligence 6, 8 (2024), 975–987.

[45] N. Muennighoff, A. Rush, B. Barak, T. Le Scao, N. Tazi, A. Piktus, S. Pyysalo, T. Wolf, and C. A. Raffel. 2023. Scaling Data-Constrained Language Models. Advances in Neural Information Processing Systems 36 (2023), 50358–50376.

[46] P. O'Neil, E. Cheng, D. Gawlick, and E. O'Neil. 1996. The Log-Structured Merge-Tree (LSM-Tree). Acta Informatica 33, 4 (1996), 351–385.

[47] S. Palkar, F. Abuzaid, P. Bailis, and M. Zaharia. 2018. Filter Before You Parse: Faster Analytics on Raw Data with Sparser. Proceedings of the VLDB Endowment 11, 11 (2018).

[48] A. Pavlo, G. Angulo, J. Arulraj, H. Lin, J. Lin, L. Ma, P. Menon, T. C. Mowry, M. Perron, I. Quah, et al. 2017. Self-Driving Database Management Systems. In CIDR, Vol. 4. 1.

[49] G. Penedo, H. Kydlíček, A. Lozhkov, M. Mitchell, C. A. Raffel, L. Von Werra, T. Wolf, et al. 2024. The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale. Advances in Neural Information Processing Systems 37 (2024), 30811–30849.

[50] G. Penedo, Q. Malartic, D. Hesslow, R. Cojocaru, A. Cappelli, H. Alobeidli, B. Pannier, E. Almazrouei, and J. Launay. 2023. The RefinedWeb Dataset for Falcon LLM: Outperforming Curated Corpora with Web Data, and Web Data Only. arXiv preprint arXiv:2306.01116 (2023).

[51] N. Polyzotis, S. Roy, S. E. Whang, and M. Zinkevich. 2018. Data Lifecycle Challenges in Production Machine Learning: A Survey. ACM SIGMOD Record 47, 2 (2018), 17–28.

[52] J. R. Quinlan. 1986. Induction of Decision Trees. Machine Learning 1, 1 (1986), 81–106.

[53] A. Ratner, S. H. Bach, H. Ehrenberg, J. Fries, S. Wu, and C. Ré. 2017. Snorkel: Rapid Training Data Creation with Weak Supervision. In Proceedings of the VLDB Endowment. International Conference on Very Large Data Bases, Vol. 11. 269.

[54] S. Schelter, J.-H. Böse, J. Kirschnick, T. Klein, and S. Seufert. 2017. Automatically Tracking Metadata and Provenance of Machine Learning Experiments. Amazon Science (2017).

[55] R. Schulze, T. Schreiber, I. Yatsishin, R. Dahimene, and A. Milovidov. 2024. ClickHouse: Lightning Fast Analytics for Everyone. Proceedings of the VLDB Endowment 17, 12 (2024), 3731–3744.

[56] D. Sculley, G. Holt, D. Golovin, E. Davydov, T. Phillips, D. Ebner, V. Chaudhary, M. Young, J.-F. Crespo, and D. Dennison. 2015. Hidden Technical Debt in Machine Learning Systems. Advances in Neural Information Processing Systems 28 (2015).

[57] T. Sell and W. Pienaar. 2019. Introducing Feast: An Open Source Feature Store for Machine Learning. Retrieved July 6, 2026 from https://feast.dev

[58] P. Shankhdhar, F. Liu, J. Narale, J. Sun, R. Schlussel, and L. Antova. 2024. Presto's History-Based Query Optimizer. Proceedings of the VLDB Endowment 17, 12 (2024), 4077–4089.

[59] D. Soboleva, F. Al-Khateeb, R. Myers, J. R. Steeves, J. Hestness, and N. Dey. 2023. SlimPajama: A 627B Token Cleaned and Deduplicated Version of RedPajama. Hugging Face dataset (2023). Retrieved July 6, 2026 from https://huggingface.co/datasets/cerebras/SlimPajama-627B

[60] L. Soldaini, R. Kinney, A. Bhagia, D. Schwenk, D. Atkinson, R. Authur, B. Bogin, K. Chandu, J. Dumas, Y. Elazar, et al. 2024. Dolma: An Open Corpus of Three Trillion Tokens for Language Model Pretraining Research. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers). 15725–15788.

[61] M. Stonebraker, D. J. Abadi, A. Batkin, X. Chen, M. Cherniack, M. Ferreira, E. Lau, A. Lin, S. Madden, E. O'Neil, P. O'Neil, A. Rasin, N. Tran, and S. Zdonik. 2005. C-Store: A Column-oriented DBMS. In Proceedings of the 31st International Conference on Very Large Data Bases (VLDB). 553–564.

[62] Tecton 2020. Tecton: The Enterprise Feature Platform. Retrieved July 6, 2026 from https://www.tecton.ai

[63] A. Thusoo, J. S. Sarma, N. Jain, Z. Shao, P. Chakka, N. Zhang, S. Antony, H. Liu, and R. Murthy. 2010. Hive – A Petabyte Scale Data Warehouse Using Hadoop. In 2010 IEEE 26th International Conference on Data Engineering (ICDE 2010). IEEE, 996–1005.

[64] H. Touvron, T. Lavril, G. Izacard, X. Martinet, M.-A. Lachaux, T. Lacroix, B. Rozière, N. Goyal, E. Hambro, F. Azhar, et al. 2023. LLaMA: Open and Efficient Foundation Language Models. arXiv preprint arXiv:2302.13971 (2023).

[65] M. Vartak, H. Subramanyam, W.-E. Lee, S. Viswanathan, S. Husnoo, S. Madden, and M. Zaharia. 2016. ModelDB: A System for Machine Learning Model Management. In Proceedings of the Workshop on Human-In-the-Loop Data Analytics. 1–3.

[66] A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin. 2017. Attention Is All You Need. Advances in Neural Information Processing Systems 30 (2017).

[67] M. Weber, D. Fu, Q. Anthony, Y. Oren, S. Adams, A. Alexandrov, X. Lyu, H. Nguyen, X. Yao, V. Adams, et al. 2024. RedPajama: An Open Dataset for Training Large Language Models. Advances in Neural Information Processing Systems 37 (2024), 116462–116492.

[68] L. Weng, D. Liu, W. Zhu, R. Zhu, J. Zheng, B. Ding, Z. Zhang, and J. Zhou. 2026. Learned Query Optimizer in Alibaba MaxCompute: Challenges, Analysis, and Solutions. arXiv preprint arXiv:2602.07336 (2026).

[69] S. E. Whang, Y. Roh, H. Song, and J.-G. Lee. 2023. Data Collection and Quality Challenges in Deep Learning: A Data-Centric AI Perspective. The VLDB Journal 32, 4 (2023), 791–813.

[70] A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, B. Gao, C. Huang, C. Lv, et al. 2025. Qwen3 Technical Report. arXiv preprint arXiv:2505.09388 (2025).

[71] M. Zaharia, M. Chowdhury, T. Das, A. Dave, J. Ma, M. McCauly, M. J. Franklin, S. Shenker, and I. Stoica. 2012. Resilient Distributed Datasets: A Fault-Tolerant Abstraction for In-Memory Cluster Computing. In 9th USENIX Symposium on Networked Systems Design and Implementation (NSDI 12). 15–28.

[72] M. Zaharia, O. Khattab, L. Chen, J. Q. Davis, H. Miller, C. Potts, J. Zou, M. Carbin, J. Frankle, N. Rao, and A. Ghodsi. 2024. The Shift from Models to Compound AI Systems. Retrieved July 6, 2026 from https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/

[73] M. Zaharia, R. S. Xin, P. Wendell, T. Das, M. Armbrust, A. Dave, X. Meng, J. Rosen, S. Venkataraman, M. J. Franklin, A. Ghodsi, J. Gonzalez, S. Shenker, and I. Stoica. 2016. Apache Spark: A Unified Engine for Big Data Processing. Commun. ACM 59, 11 (2016), 56–65.

[74] G. Zhang, S. Qu, J. Liu, C. Zhang, C. Lin, C. L. Yu, D. Pan, E. Cheng, J. Liu, Q. Lin, et al. 2024. MAP-NEO: Highly Capable and Transparent Bilingual Large Language Model Series. arXiv preprint arXiv:2405.19327 (2024).
