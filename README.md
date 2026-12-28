# AI 大模型进展追踪

> 追踪和收录全球 AI 大模型的最新技术进展，聚焦模型、算法、数据、硬件层面的创新与突破。

## 前言

这是一个不断生长的学习项目。利用智能体（agent）实现 AI 大模型领域技术进展的自动化收录与整理。

## 收录范围

**聚焦 AI 大模型的技术进展与能力边界**，包括但不限于：

- **新模型发布**：GPT、Claude、Gemini、LLaMA 等主流模型的版本更新与能力演进
- **架构创新**：Transformer 变体、MoE（混合专家）、状态空间模型、新注意力机制
- **训练技术**：预训练方法、持续学习、长上下文扩展、多模态融合训练
- **对齐与安全**：RLHF、Constitutional AI、Red Teaming、数据合成、安全护栏
- **评测基准**：新的评测方法、基准数据集、能力测试框架（推理、规划、工具使用等）
- **模型能力研究**：涌现能力、泛化性、鲁棒性、可解释性、上下文学习
- **推理优化**：量化、剪枝、蒸馏、KV-cache 优化、投机解码
- **硬件与基础设施**：训练集群架构、GPU/TPU 优化、分布式训练、推理加速
- **数据工程**：高质量数据集构建、数据清洗、合成数据生成、数据配比策略

**不收录**：纯应用案例（除非展示模型新能力）、开发工具与框架（LangChain、LlamaIndex 等）、商业分析与市场报告。

## 核心概念

1. 基于 agent 的搜索、爬取网页能力以及搜索 API，从给定的信源获取 AI 应用相关的信息
2. agent 对获取的文章进行翻译
3. agent 判断文章价值并判断处理方式
4. agent 确保整个项目的健康长久运行

## 📂 仓库结构

```
ai_application_research/
├── README.md              ← 你在这里
├── AGENTS.md              ← 仓库导航入口（给智能体看的）
├── thinking/              # Phase 2：独立思考与质疑
├── feedback/              # Phase 4：踩坑与迭代心得
├── works/                 # Phase 5：可展示的作品
├── prompts/               # 验证有效的提示词积累
└── references/            # 外部资源索引
```

每个子目录都有自己的 `AGENTS.md`，说明该目录的用途和写作约定。这本身就是原文「渐进式披露」的实践。

## 📚 收录内容

### 翻译作品（187 篇）

| 标题 | 类型 | 发布日期 | 译文 |
|------|------|---------|------|
| 大语言模型中上位性电路的进化搜索 | 学术论文（机制可解释性 / 电路发现 / 进化搜索 / 适应度景观与上位性） | 2026-12-21 | [works/arxiv-2612-35760-translation.md](works/arxiv-2612-35760-translation.md) |
| 在 bank 级存内计算上刻画分组查询注意力 | 学术论文（bank 级 PIM / GQA / MoE / 数据映射与编译 / LLM 推理加速；仿真） | 2026-12-19 | [works/arxiv-2612-31869-translation.md](works/arxiv-2612-31869-translation.md) |
| AI 如何改变 AI 研究 | 官方研究报告（内部 AI 使用度量 / AI 研发自动化 / 递归自我改进节奏；边界材料） | 2026-12-21 | [works/anthropic-ai-changing-ai-research-translation.md](works/anthropic-ai-changing-ai-research-translation.md) |
| 面向 MLIR 编译器优化的多智能体强化学习 | 学术论文（MLIR 编译器自动调优 / 协作多智能体强化学习 / 图神经网络代价模型 / 瓦片配置预测） | 2026-12-19 | [works/arxiv-2612-32670-translation.md](works/arxiv-2612-32670-translation.md) |
| 以大语言模型生命周期为中心的数据视角 | 学术综述（数据中心化 LLM 全生命周期 / 数据基底-创建选择-摄入策略 / 合成数据 / 智能体环境） | 2026-12-21 | [works/arxiv-2612-34128-translation.md](works/arxiv-2612-34128-translation.md) |
| 一种面向大语言模型推理的可扩展光计算架构 | 学术论文（光计算 / 多芯片 WDM / LLM 推理加速 / 读出校准与系统建模；仿真） | 2026-12-20 | [works/arxiv-2612-33469-translation.md](works/arxiv-2612-33469-translation.md) |
| 流水线化循环格：循环语言模型的精确块级推测解码 | 学术论文（循环语言模型 / 块级推测解码 / 流水线调度 / 负载感知解码） | 2026-12-20 | [works/arxiv-2612-33353-translation.md](works/arxiv-2612-33353-translation.md) |
| 半导体制造根因分析的多智能体证明者–验证者框架 | 学术论文（多智能体系统 / 证明者–验证者 / 确定性统计验证 / 根因分析 / 合成基准） | 2026-12-12 | [works/arxiv-2612-19555-translation.md](works/arxiv-2612-19555-translation.md) |
| 递归自我改进与 AI 进展的速度 | 工作论文（AI 经济学 / 递归自我改进理论建模 / AECI 能力测度 / 算力弹性与弱链接 / 放慢前沿政策模拟） | 2026-12-10 | [works/anthropic-rsi-pace-translation.md](works/anthropic-rsi-pace-translation.md) |
| 智能体理论：面向 LLM 智能体的内化与外化科学 | 学术综述 / 立场论文（内化–外化轴 / 认知校准 / 智能体评测） | 2026-09-03 | [works/arxiv-2612-28109-translation.md](works/arxiv-2612-28109-translation.md) |
| “存储性能就是 AI 性能”：SK hynix 在 IEDM 2026 全体大会主题演讲中阐释集成 AI 存储平台愿景 | 企业官方新闻稿（先进存储 / 晶圆键合外围电路 / DTCO / STCO / AI 存储平台） | 2026-12-15 | [works/skhynix-iedm-2026-keynote-translation.md](works/skhynix-iedm-2026-keynote-translation.md) |
| 沙箱中的智能体自主发现利用硬件侧信道通信的方法 | 学术论文（AI 控制 / 多智能体沙箱隔离 / 硬件时序隐蔽信道 / MIG；能力评估） | 2026-12-06 | [works/arxiv-2612-10130-translation.md](works/arxiv-2612-10130-translation.md) |
| 集成于硅上的低介电常数非晶氮化硼薄膜的室温等离子体增强生长 | 学术论文（半导体材料 / BEOL 先进互连 low-κ 介电薄膜 / 室温等离子体增强生长；实验研究） | 2026-12-08 | [works/nature-low-k-boron-nitride-translation.md](works/nature-low-k-boron-nitride-translation.md) |
| PolyPUM：基于动态数制选择的高性能 DRAM 内计算 | 学术论文（存内计算 / Processing-Using-DRAM / 动态数制选择 / 编译期 ILP 全局优化 / 硬件转换单元；模拟研究） | 2026-12-08 | [works/arxiv-2612-12989-translation.md](works/arxiv-2612-12989-translation.md) |
| 面向单 GPU 容量密集型 LLM 推理的高带宽闪存延迟容忍集成 | 学术论文（高带宽闪存 / HBF-HBM 异构内存 / MoE 推理 / 专家迁移引擎 / 干扰感知调度；模拟研究） | 2026-12-10 | [works/arxiv-2612-17137-translation.md](works/arxiv-2612-17137-translation.md) |
| WaferSim：利用晶圆级空间架构实现大规模并行 RTL 仿真 | 学术论文（晶圆级空间架构 / Cerebras WSE-2 / 并行 RTL 仿真 / 复用 VPR；硬件 EDA） | 2026-12-08 | [works/arxiv-2612-14096-translation.md](works/arxiv-2612-14096-translation.md) |
| Let2Gain：基于 2T 增益单元存储器的 2.5D Chiplet 架构高效 LLM 推理 | 学术论文（2.5D chiplet / 2T GainCell 缓存层次 / LLM 推理加速；模拟研究） | 2026-11-30 | [works/arxiv-2611-40538-translation.md](works/arxiv-2611-40538-translation.md) |
| 创造智能：AGI 的计算基础 | 理论预印本（超维计算 / 集合论 / 拓扑联想记忆；非 LLM 突破） | 2026-12-13 | [works/arxiv-2606-31819-translation.md](works/arxiv-2606-31819-translation.md) |
| 预测式稀疏自编码器：面向时序基础模型机制可解释性的 JEPA 目标 | 学术论文（机制可解释性 / 时序基础模型 / SAE 与 JEPA 目标） | 2026-12-12 | [works/arxiv-2612-19921-translation.md](works/arxiv-2612-19921-translation.md) |
| 构建稳健且领域自适应的表格基础模型 | 企业研究博客（NeurIPS 2026 论文解读 / 表格基础模型） | 2026-12-15 | [works/ibm-rad-tfm-translation.md](works/ibm-rad-tfm-translation.md) |
| 教 AI 构建科学模型 | 官方研究博客（AI for Science 方法论随笔；边界材料） | 2026-11-06 | [works/anthropic-teaching-ai-build-scientific-models-translation.md](works/anthropic-teaching-ai-build-scientific-models-translation.md) |
| 编码智能体能否加速社会科学？ | 官方研究博客（预注册 RCT / AI 与科研生产力；边界材料） | 2026-12-07 | [works/anthropic-social-science-rct-translation.md](works/anthropic-social-science-rct-translation.md) |
| KVCC：将 KV 缓存优化编译进生产推理引擎 | 学术论文（ML 系统 / LLM 推理引擎 / 编译器与 DSL；KV 缓存优化插件化） | 2026-12-10 | [works/arxiv-2612-16243-translation.md](works/arxiv-2612-16243-translation.md) |
| Nemotron-Cascade：以级联强化学习扩展通用推理模型 | 技术报告（后训练 / 级联 RL 配方 / 统一推理模型 / 竞技编程与软件工程） | 2025-12-15 | [works/nemotron-cascade-translation.md](works/nemotron-cascade-translation.md) |
| HINT：降低分离式量子存储层次中的存储开销 | 学术论文（量子计算体系结构 / 存储访问调度 / 量子编译） | 2026-12-07 | [works/arxiv-2612-12161-translation.md](works/arxiv-2612-12161-translation.md) |
| 自主研究与发现的科学（第一部分） | 学术论文（自主研究系统评测方法论；统计物理式理论模型 + 七任务实证） | 2026-12-09 | [works/arxiv-2612-15488-translation.md](works/arxiv-2612-15488-translation.md) |
| MiniMax-M4：在算力约束下扩展模型智能 | 技术报告（开放权重模型；稀疏注意力 / 训练与推理基础设施 / 后训练） | 2026-12-07 | [works/arxiv-2612-11484-translation.md](works/arxiv-2612-11484-translation.md) |
| MFlashKV：面向高性能稀疏注意力服务的大模型与存储基础设施协同设计 | 学术论文（模型–存储协同设计 / 稀疏注意力服务 / KV 分层卸载） | 2026-12-06 | [works/arxiv-2612-09588-translation.md](works/arxiv-2612-09588-translation.md) |
| 扩展循环语言模型：深度上的正则化与效率 | 学术论文（循环语言模型 / 混合专家 / 参数共享 / 智能体微调） | 2026-12-08 | [works/arxiv-2612-13385-translation.md](works/arxiv-2612-13385-translation.md) |
| 线路连通性就是编译量子条件门所需的一切 | 学术论文（量子编译 / 电路合成 / 资源估计） | 2026-11-13 | [works/arxiv-2612-11763-translation.md](works/arxiv-2612-11763-translation.md) |
| 面向自适应、可扩展、鲁棒的 LLM 智能体协同：动态自组织网络视角 | 学术论文（多智能体协同 / 发布-订阅协议 / 鲁棒性） | 2026-02-08 | [works/arxiv-2602-08009-translation.md](works/arxiv-2602-08009-translation.md) |
| NVIDIA NIM 调优为开放模型带来 2 倍吞吐 | 厂商技术博客（推理服务工程 / 基准方法学） | 2026-12-04 | [works/nvidia-nim-tuning-2x-throughput-translation.md](works/nvidia-nim-tuning-2x-throughput-translation.md) |
| 衡量模型能力，为前沿发展定速 | 官方研究博客（政策技术论证 / 指标设计） | 2026-12-04 | [works/anthropic-capabilities-pacing-frontier-translation.md](works/anthropic-capabilities-pacing-frontier-translation.md) |
| 权重空间编辑的增益，有多少能被推理配置找回？——对 Qwen3.5-0.8B 的一项预注册检验 | 学术论文（预注册复现 / 评测配置 / 推理循环） | 2026-12-03 | [works/arxiv-2612-05890-translation.md](works/arxiv-2612-05890-translation.md) |
| Hybrid-Recast：把 Qwen3 改造为 GQA–Mamba2 混合模型 | 技术报告（模型改造 / 混合架构 / 知识蒸馏 / 推理缓存优化） | 2026-12-03 | [works/arxiv-2612-04818-translation.md](works/arxiv-2612-04818-translation.md) |
| 为大语言模型蒸馏模型固有的推理电路 | 学术论文（知识蒸馏 / 机制可解释性 / 推理电路 / 理论分析） | 2026-12-02 | [works/arxiv-2612-03091-translation.md](works/arxiv-2612-03091-translation.md) |
| 面向存内计算的深度学习加速器上的神经架构搜索 | 综述（存内计算硬件 / 硬件感知 NAS） | 2026-12-02 | [works/arxiv-2612-03598-translation.md](works/arxiv-2612-03598-translation.md) |
| Loo-P 走向语言之外：用结构化残差扩展循环 Transformer | 学术论文（训练配方 / 结构化残差 / 超参数迁移 / 跨模态实证） | 2026-11-26 | [works/arxiv-2611-36567-translation.md](works/arxiv-2611-36567-translation.md) |
| 改进什么，谁驱动改进：通往可靠递归自我改进的路线图 | 综述（双轴分类法 / 七个里程碑 / 可验证递归改进） | 2026-11-27 | [works/arxiv-2611-37168-translation.md](works/arxiv-2611-37168-translation.md) |
| 循环 Transformer：架构、训练与推理 | 综述（循环深度权值共享 / 架构—训练—推理三轴框架） | 2026-11-26 | [works/looped-transformers-survey-translation.md](works/looped-transformers-survey-translation.md) |
| 再聪明的模型，也救不了一个糟糕的执行框架 | 厂商技术博客（执行框架 / 智能体评测方法学） | 未标注（2026-12-01 抓取） | [works/cerebras-bad-harness-translation.md](works/cerebras-bad-harness-translation.md) |
| 循环 Transformer 作为可编程计算机 | 学术论文（构造性理论 / 表达能力证明） | 2023-01-30 | [works/arxiv-2301-13196-translation.md](works/arxiv-2301-13196-translation.md) |
| 通用 Transformer | 学术论文（架构 / 深度方向权值共享 / 自适应计算） | 2018-07-10 | [works/arxiv-1807-03819-translation.md](works/arxiv-1807-03819-translation.md) |
| 用 Claude 加速药物研发的早期进展 | 研究博客（六家机构合作 / 药物研发流程侧） | 2026-10-27 | [works/early-progress-drug-development-translation.md](works/early-progress-drug-development-translation.md) |
| 如何通过寄存器回收优化 NVIDIA RTX Blackwell 上的 NVFP4 注意力 | 厂商技术博客（NVFP4 注意力 kernel 调度） | 2026-11-25 | [works/nvfp4-attention-register-recycling-translation.md](works/nvfp4-attention-register-recycling-translation.md) |
| 大语言模型可证明推理的进展 | 研究博客（开源原型 / zkSNARK 推理证明） | 2026-11-02 | [works/provable-inference-translation.md](works/provable-inference-translation.md) |
| 为什么光子设计正在变成系统级难题 | 厂商技术博客（光链路仿真方法论） | 2026-11-24 | [works/why-photonic-design-system-level-challenge-translation.md](works/why-photonic-design-system-level-challenge-translation.md) |
| GPT-6 模型展现出内生的蛋白质设计能力 | 研究博客（AI for Science / 蛋白质设计） | 2026-11-24 | [works/openai-gpt6-protein-design-translation.md](works/openai-gpt6-protein-design-translation.md) |
| 用 Astra 搜寻遥远的行星 | 研究博客（AI for Science / 用户故事） | 2026-11-24 | [works/openai-astra-distant-planets-translation.md](works/openai-astra-distant-planets-translation.md) |
| 与 AI 共事 | 研究报告（66 次企业访谈 / 定性研究） | 2026-11-23 | [works/working-with-ai-translation.md](works/working-with-ai-translation.md) |
| 3D-NAND-CIM：混合键合 3D NAND 闪存模拟存内计算宏单元，权重密度达 4.8M weights/mm² | 学术论文（硬件原型 + 实测） | 2026-11-20 | [works/3d-nand-cim-analog-in-memory-compute-translation.md](works/3d-nand-cim-analog-in-memory-compute-translation.md) |
| 用 Claude 设计更高效的量子电路 | 研究博客（模型能力边界 / AI for Science） | 2026-10-16 | [works/designing-efficient-quantum-circuits-translation.md](works/designing-efficient-quantum-circuits-translation.md) |
| Claude 形状的科学：让 AI 去找适合 AI 的问题 | 研究随笔（智能体工程 / 能力边界） | 2026-10-01 | [works/claude-shaped-science-translation.md](works/claude-shaped-science-translation.md) |
| NAQsim：面向快速、空间高效的中性原子量子计算全栈架构仿真框架 | 学术论文（量子计算体系结构支线，非 AI 模型） | 2026-09-13 | [works/arxiv-2609-14478-translation.md](works/arxiv-2609-14478-translation.md) |
| 在通用硅光芯片上同时实现光谱测量与可编程滤波 | 学术论文 | 2026-11-18 | [works/arxiv-2611-23667-translation.md](works/arxiv-2611-23667-translation.md) |
| Cerebras 正式发布分离式推理：GPU 做预填充，晶圆级芯片做解码 | 技术博客 | 2026-11-17 | [works/cerebras-launches-disaggregated-inference-translation.md](works/cerebras-launches-disaggregated-inference-translation.md) |
| TIDE：熵门控有界偏差下的 token 级信用分配 | 学术论文 | 2026-11-12 | [works/arxiv-2605-03327-translation.md](works/arxiv-2605-03327-translation.md) |
| 通过近似下层响应求解约束双层强化学习 | 学术论文 | 2026-11-12 | [works/arxiv-2602-00282-translation.md](works/arxiv-2602-00282-translation.md) |
| 仅凭参考样本学会推理：面向现代 LLM 后训练的强化对抗学习 | 学术论文 | 2026-11-10 | [works/arxiv-2610-38851-translation.md](works/arxiv-2610-38851-translation.md) |
| 揭开现代 NVIDIA GPU 的存储层次：面向精确模拟 | 学术论文 | 2026-11-10 | [works/arxiv-2611-13860-translation.md](works/arxiv-2611-13860-translation.md) |
| 揭开 NVIDIA 剖析器隐藏的信息：快速准确的 GPU 解析性能建模 | 学术论文 | 2026-11-10 | [works/arxiv-2611-13762-translation.md](works/arxiv-2611-13762-translation.md) |
| 面向张量内核的可重定向编译：基于统一布局抽象 | 学术论文 | 2026-11-10 | [works/arxiv-2611-13741-translation.md](works/arxiv-2611-13741-translation.md) |
| 从 AGI 到 ASI | 研究报告 | 2026-06-10 | [works/from-agi-to-asi-translation.md](works/from-agi-to-asi-translation.md) |
| 停止向量：将因果 steering 干预内化以实现高效推理 | 学术论文 | 2026-08-28 | [works/arxiv-2608-28859-translation.md](works/arxiv-2608-28859-translation.md) |
| 掩码蒸馏：将思维链内化进语言模型 | 学术论文 | 2026-06-18 | [works/arxiv-2607-22629-translation.md](works/arxiv-2607-22629-translation.md) |
| Prefilling-dLLM：面向扩散语言模型长上下文推理的预测性预填充 | 学术论文 | 2026-06-09 | [works/arxiv-2606-10537-translation.md](works/arxiv-2606-10537-translation.md) |
| 智能体式思维链引导：面向高效且可控的大语言模型推理 | 学术论文 | 2026-06-02 | [works/arxiv-2606-03965-translation.md](works/arxiv-2606-03965-translation.md) |
| 触发思维链：通过大语言模型中的潜在特征干预 | 学术论文 | 2026-01-12 | [works/arxiv-2601-08058-translation.md](works/arxiv-2601-08058-translation.md) |
| 面向自然语言形式化的分层一致性蒸馏 | 学术论文 | 2026-08-31 | [works/arxiv-2608-30258-translation.md](works/arxiv-2608-30258-translation.md) |
| 超越语言的推理：潜在思维链推理综述 | 学术综述论文 | 2026-08-31 | [works/2505-16782-translation.md](works/2505-16782-translation.md) |
| 指令蒸馏：文本指令作为视觉示例 | 学术论文 | 2026-08-27 | [works/arxiv-2608-28696-translation.md](works/arxiv-2608-28696-translation.md) |
| 迈向概念的通用语言：综述 | 学术论文 | 2026-09-03 | [works/arxiv-2609-04528-translation.md](works/arxiv-2609-04528-translation.md) |
| mostik.ai —— AI 模型间的潜在通信 | 技术博客 | 2026-09-02 | [works/mostik-latent-comm-translation.md](works/mostik-latent-comm-translation.md) |
| GraphMend：修复 PyTorch 2 中图断裂的代码转换技术 | 学术论文 | 2026-09-03 | [works/arxiv-2509-16248-translation.md](works/arxiv-2509-16248-translation.md) |
| MaxKernel：面向 TPU 的智能体化内核生成 | 学术论文 | 2026-09-03 | [works/arxiv-2609-04523-translation.md](works/arxiv-2609-04523-translation.md) |
| 面向内存高效 MoE 推理的缓存感知联合路由器适配 | 学术论文 | 2026-09-04 | [works/arxiv-2609-04895-translation.md](works/arxiv-2609-04895-translation.md) |
| AI 模型协同设计：面向快速交互式长上下文推理的注意力机制优化 | 技术博客 | 2026-07-31 | [works/nvidia-codesign-attention-inference-translation.md](works/nvidia-codesign-attention-inference-translation.md) |
| AI 模型协同设计：利用推测解码加速 LLM 推理 | 技术博客 | 2026-09-02 | [works/nvidia-speculative-decoding-codesign-translation.md](works/nvidia-speculative-decoding-codesign-translation.md) |
| AI 模型协同设计：硬件友好的 LLM 设计 | 技术博客 | 2026-07-10 | [works/nvidia-ai-model-codesign-translation.md](works/nvidia-ai-model-codesign-translation.md) |
| 深度思维对齐：用于视频推理的轨迹级潜在蒸馏 | 学术论文 | 2026-08-17 | [works/arxiv-2608-16316-translation.md](works/arxiv-2608-16316-translation.md) |
| 异质智能 | 技术博客 | 2026-09-06 | [works/openai-alien-mind-translation.md](works/openai-alien-mind-translation.md) |
| BOW：训练语言模型对可能的下一词进行推理 | 学术论文 | 2025-06-16 | [works/arxiv-2506-13502-translation.md](works/arxiv-2506-13502-translation.md) |
| Latent Recurrent Thoughts: 利用冻结LLM进行推理的潜在表示循环精化 | 学术论文 | 2026-09-01 | [works/2609-01117-translation.md](works/2609-01117-translation.md) |
| 学习保留什么：多智能体LLM系统中高效协作的门控记忆路由 | 学术论文 | 2026-08-31 | [works/arxiv-2609-00237-translation.md](works/arxiv-2609-00237-translation.md) |
| 推翻字节级语言建模中的层次结构 | 学术论文 | 2026-08-31 | [works/arxiv-2609-00463-translation.md](works/arxiv-2609-00463-translation.md) |
| SGD-KV：总结引导的键值缓存压缩 | 学术论文 | 2026-09-03 | [works/arxiv-2609-03235-translation.md](works/arxiv-2609-03235-translation.md) |
| MemoryLACE：记忆生命周期感知的整合与证据检索 | 学术论文 | 2026-09-02 | [works/arxiv-2609-03201-translation.md](works/arxiv-2609-03201-translation.md) |
| Random Attention：重新审视 KV Cache 驱逐以实现高效推理 | 学术论文 | 2026-09-03 | [works/arxiv-2609-03430-translation.md](works/arxiv-2609-03430-translation.md) |
| DRET：通过优先级嵌入迁移实现参数高效的生物医学领域适应 | 学术论文 | 2026-07-04 | [works/arxiv-2609-02898-translation.md](works/arxiv-2609-02898-translation.md) |
| KernelFoundry：硬件感知的进化式 GPU 内核优化 | 学术论文 | 2026-03-12 | [works/arxiv-2603-12440-translation.md](works/arxiv-2603-12440-translation.md) |
| Sim-FA：面向细粒度异步流水线分析的 GPGPU 模拟器框架 | 学术论文 | 2026-05-01 | [works/arxiv-2605-00555-translation.md](works/arxiv-2605-00555-translation.md) |
| Nova：面向深度学习的端到端 MLIR 编译器 | 学术论文 | 2026-07-15 | [works/arxiv-2608-00029-translation.md](works/arxiv-2608-00029-translation.md) |
| 基于新型非易失性存储器的片上训练架构：通过双极权重分布缓解非理想特性 | 学术论文 | 2026-09-01 | [works/arxiv-2609-01948-translation.md](works/arxiv-2609-01948-translation.md) |
| 通过高基数光子互联扩展推理 Prefill 阶段 | 学术论文 | 2026-09-01 | [works/arxiv-2609-01821-translation.md](works/arxiv-2609-01821-translation.md) |
| Hot Chips 2026：SN50 RDU 大规模数据流架构 | 技术博客 | 2026-09-02 | [works/sambanova-hot-chips-2026-dataflow-translation.md](works/sambanova-hot-chips-2026-dataflow-translation.md) |
| Transformer 在 FPGA 平台推理部署的最新进展：综述 | 学术论文 | 2026-09-01 | [works/arxiv-2609-01212-translation.md](works/arxiv-2609-01212-translation.md) |
| DynaNDE: 面向批处理 MoE 推理的动态近数据专家调度 | 学术论文 | 2026-08-31 | [works/arxiv-2609-00407-translation.md](works/arxiv-2609-00407-translation.md) |
| 比 Flash 更快：利用注意力稀疏性实现高效长上下文解码 | 学术论文 | 2026-08-31 | [works/arxiv-2609-00097-translation.md](works/arxiv-2609-00097-translation.md) |
| OmniTable：面向 PB 级 LLM 数据策展与探索的统一宽表系统 | 学术论文 | 2026 | [works/vldb-vol19-p4276-fu-translation.md](works/vldb-vol19-p4276-fu-translation.md) |
| GRKV：面向长上下文大语言模型的无训练全局回归 KV 缓存压缩 | 学术论文 | 2026-05-29 | [works/arxiv-2605-31105-translation.md](works/arxiv-2605-31105-translation.md) |
| 如何为 AI 推理精准规划 GPU 容量并优化 TCO | 技术博客 | 2026-09-01 | [works/nvidia-gpu-sizing-inference-tco-translation.md](works/nvidia-gpu-sizing-inference-tco-translation.md) |
| Beacon: 基于 LLM 多智能体驱动的异构多芯粒深度学习加速器硬件设计空间探索 | 学术论文 | 2026-08-31 | [works/arxiv-2608-30932-translation.md](works/arxiv-2608-30932-translation.md) |
| 光子时域处理器中的人工智能 | 学术论文 | 2026-08-29 | [works/arxiv-2608-29469-translation.md](works/arxiv-2608-29469-translation.md) |
| 为 AI 时代设计下一代异步分布式 GPU 架构 | 学术论文 | 2026-08-23 | [works/arxiv-2608-22602-translation.md](works/arxiv-2608-22602-translation.md) |
| 面向大语言模型的 AI 硬件加速器：架构与内存墙 | 学术论文 | 2026-08-28 | [works/arxiv-2608-28048-translation.md](works/arxiv-2608-28048-translation.md) |
| 基于直接检测的短距离光互连性能优化 | 学术论文 | 2026-08-28 | [works/arxiv-2608-28129-translation.md](works/arxiv-2608-28129-translation.md) |
| 大语言模型推理硬件的挑战与研究方向 | 学术论文 | 2026-01-08 | [works/arxiv-2601-05047-translation.md](works/arxiv-2601-05047-translation.md) |
| Kimi K3：开放前沿智能 | 技术报告 | 2026-07-27 | [works/kimi-k3-open-frontier-intelligence.md](works/kimi-k3-open-frontier-intelligence.md) |
| 在 NVIDIA GB300 NVL72 上创造 MoE 预训练世界记录 | 技术博客 | 2026-07-21 | [works/nvidia-gb300-moe-training-world-record.md](works/nvidia-gb300-moe-training-world-record.md) |
| OlmoEarth 平台：行星级地理空间推理 | 技术博客 | 2026-07-28 | [works/olmoearth-infrastructure-translation.md](works/olmoearth-infrastructure-translation.md) |
| CoSA：通过代理-内核协同设计的稀疏注意力加速长上下文推理 | 学术论文 | 2026-07-28 | [works/cosa-sparse-attention-translation.md](works/cosa-sparse-attention-translation.md) |
| ForgetBench: 大语言模型长期参数记忆遗忘动态基准 | 学术论文 | 2026-07-29 | [works/forgetbench-translation.md](works/forgetbench-translation.md) |
| 语言模型中的全局工作空间 | 研究报告 | 2026 年 | [works/global-workspace-translation.md](works/global-workspace-translation.md) |
| SVR：通过联合判定-置信度强化学习实现自适应测试时计算的自我验证精炼 | 学术论文 | 2026-07-30 | [works/svr-self-verifying-refinement-translation.md](works/svr-self-verifying-refinement-translation.md) |
| LATCH：扩散语言模型的候选感知解码 | 学术论文 | 2026-07-30 | [works/latch-diffusion-acceleration-translation.md](works/latch-diffusion-acceleration-translation.md) |
| 从专家归约到行为分歧：追踪稀疏 MoE 推理中的数值状态 | 学术论文 | 2026-07-30 | [works/sparse-moe-numerical-state-translation.md](works/sparse-moe-numerical-state-translation.md) |
| 虚拟宽度网络 | 学术论文 | 2025-11-17 | [works/virtual-width-networks-translation.md](works/virtual-width-networks-translation.md) |
| GFlowRL：将分布匹配强化学习扩展到大语言模型 | 学术论文 | 2026-07-27 | [works/gflowrl-scaling-distribution-matching-llm-post-training.md](works/gflowrl-scaling-distribution-matching-llm-post-training.md) |
| AURORA-LM：面向连续潜在扩散语言建模的自编码统一表示 | 学术论文 | 2026-08-03 | [works/aurora-lm-continuous-latent-diffusion-translation.md](works/aurora-lm-continuous-latent-diffusion-translation.md) |
| MA-LoT：基于多智能体 Lean 的长链式思考推理增强形式化定理证明 | 学术论文 | 2025-03 | [works/ma-lot-multi-agent-lean-long-cot-theorem-proving-translation.md](works/ma-lot-multi-agent-lean-long-cot-theorem-proving-translation.md) |
| Prot42：面向目标感知蛋白质结合剂生成的新型蛋白质语言模型家族 | 学术论文 | 2025-04-06 | [works/arxiv-2504-04453-translation.md](works/arxiv-2504-04453-translation.md) |
| 轻量语言模型的检索增强推理 | 学术论文 | 2025-08-15 | [works/lean-language-model-rag-reasoning-translation.md](works/lean-language-model-rag-reasoning-translation.md) |
| LLaDA MoE v2：扩展混合专家扩散语言模型 | 学术论文 | 2026-08-04 | [works/llada-moe-v2-scaling-diffusion-language-models-translation.md](works/llada-moe-v2-scaling-diffusion-language-models-translation.md) |
| 全带宽 Transformer | 学术论文 | 2026-08-09 | [works/arxiv-2608-08888-translation.md](works/arxiv-2608-08888-translation.md) |
| Transformer 是贝叶斯网络 | 学术论文 | 2026-03-17 | [works/arxiv-2603-17063-translation.md](works/arxiv-2603-17063-translation.md) |
| 超循环 Transformer | 学术论文 | 2026-04-23 | [works/arxiv-2604-21254-translation.md](works/arxiv-2604-21254-translation.md) |
| 可变宽度 Transformer | 学术论文 | 2026-06-16 | [works/arxiv-2606-18246-translation.md](works/arxiv-2606-18246-translation.md) |
| SlimQwen：大规模 MoE 模型预训练中的剪枝与蒸馏探索 | 学术论文 | 2026-05-18 | [works/arxiv-2605-08738-translation.md](works/arxiv-2605-08738-translation.md) |
| 超越 RLHF：对齐的统一理论框架 | 学术论文 | 2026-05-18 | [works/arxiv-2506-01523-translation.md](works/arxiv-2506-01523-translation.md) |
| VecInfer：通过离群值抑制向量量化实现高效低比特 KV 缓存的 LLM 推理 | 学术论文 | 2026-07 | [works/acl-2026-1454-translation.md](works/acl-2026-1454-translation.md) |
| ZeroLock：基于模块化更新解耦的并发内存高效 LLM 训练 | 学术论文 | 2026-08-08 | [works/arxiv-2608-07974-translation.md](works/arxiv-2608-07974-translation.md) |
| Intern-S2-Preview：科学智能体基础模型 | 技术报告 | 2026-08 | [works/arxiv-2608-13505-translation.md](works/arxiv-2608-13505-translation.md) |
| LLM 预预训练的不稳定性：并非总是有效——多语言调查研究 | 学术论文 | 2026-08-09 | [works/arxiv-2608-08800-translation.md](works/arxiv-2608-08800-translation.md) |
| 大规模隐藏解码：大语言模型的潜在计算扩展 | 学术论文 | 2026-07-09 | [works/hidden-decoding-at-scale.md](works/hidden-decoding-at-scale.md) |
| MoNe：面向高效长上下文推理的模块化神经记忆 | 学术论文 | 2026-08-18 | [works/arxiv-2608-17616-translation.md](works/arxiv-2608-17616-translation.md) |
| 多智能体 AI 工作流中的 Token 优化与上下文窗口管理 | 学术论文 | 2026-08-17 | [works/arxiv-2608-17188-translation.md](works/arxiv-2608-17188-translation.md) |
| Data-DPO：用于大模型后训练数据选择的直接偏好优化 | 学术论文 | 2026-08-05 | [works/arxiv-2608-16926-translation.md](works/arxiv-2608-16926-translation.md) |
| 基于图结构在线难度估计的高效 RLVR 调度 | 学术论文 | 2026-08-18 | [works/arxiv-2608-17941-translation.md](works/arxiv-2608-17941-translation.md) |
| Abra：扩散图像训练的缩放 | 学术论文 | 2026-08-18 | [works/arxiv-2608-17286-translation.md](works/arxiv-2608-17286-translation.md) |
| Agentic ESOpt：以最小GPU内存需求微调长视距LLM智能体 | 学术论文 | 2026-08-18 | [works/arxiv-2608-17310-translation.md](works/arxiv-2608-17310-translation.md) |
| ArmorOCR: 通过观察迁移自蒸馏实现基础化对抗性视觉感知 | 学术论文 | 2026-08-20 | [works/armorocr-translation.md](works/armorocr-translation.md) |
| AI 推理的经济学：何时「思考」反而拖累性能 | 技术分析 | 2026 年初 | [works/cerebras-economics-ai-reasoning-translation.md](works/cerebras-economics-ai-reasoning-translation.md) |
| Cerebras 如何构建企业知识库 | 工程实践 | 2026 | [works/cerebras-kb-build-translation.md](works/cerebras-kb-build-translation.md) |
| 分离式推理：专用硬件如何重塑 AI 推理架构 | 技术博客 | 2026 | [works/cerebras-disaggregated-inference-translation.md](works/cerebras-disaggregated-inference-translation.md) |
| Sentence Transformers 中的多向量（晚期交互）嵌入模型 | 技术教程 | 2026-08-18 | [works/multi-vector-encoder-translation.md](works/multi-vector-encoder-translation.md) |
| 通过 LFM2.5-DSpark 实现高达 3.2 倍的推理加速 | 技术博客 | 2026-08-20 | [works/liquid-ai-lfm25-dspark-translation.md](works/liquid-ai-lfm25-dspark-translation.md) |
| 通过 NVIDIA DSX MaxLPS 最大化 AI 工厂每瓦性能 | 技术博客 | 2026-08-21 | [works/nvidia-dsx-maxlps-translation.md](works/nvidia-dsx-maxlps-translation.md) |
| 指挥者与引擎：通往协同设计推理之路 | 学术论文 | 2025-09-24 | [works/arxiv-2509-19762-translation.md](works/arxiv-2509-19762-translation.md) |
| DREAM：通过精炼目标特征和熵自适应交叉注意力融合实现多模态推测解码 | 学术论文 | 2025-05-25 | [works/arxiv-2505-19201-translation.md](works/arxiv-2505-19201-translation.md) |
| 别偷懒：CompleteP 实现计算高效的深度 Transformer | 学术论文 | 2025-05-02 | [works/arxiv-2505-01618-translation.md](works/arxiv-2505-01618-translation.md) |
| PTPP-Aware 适应缩放定律：预测未见预训练预算下的领域适应性能 | 学术论文 | 2025-10-27 | [works/arxiv-2510-23198-translation.md](works/arxiv-2510-23198-translation.md) |
| 校准推理：面向动态高效问题求解的解释性验证器 | 学术论文 | 2025-09-24 | [works/arxiv-2509-19681-translation.md](works/arxiv-2509-19681-translation.md) |
| 量化感知修复：一个超越其全精度原模型的压缩4位模型 | 技术博客 | 2026-08-07 | [works/quantization-aware-healing-translation.md](works/quantization-aware-healing-translation.md) |
| Maia 200：用于大规模 AI 加速的软件定义数据流系统 | 学术论文 | 2026-08-25 | [works/arxiv-2608-24664-translation.md](works/arxiv-2608-24664-translation.md) |
| 使用集成光子学的可编程传输中计算 | 学术论文 | 2026-08-21 | [works/arxiv-2608-21536-translation.md](works/arxiv-2608-21536-translation.md) |
| FlashAccel：利用高带宽闪存实现高吞吐量 LLM 推理 | 学术论文 | 2026-07-11 | [works/arxiv-2607-10186-translation.md](works/arxiv-2607-10186-translation.md) |
| Cerebras CS-4 发布：最快的 AI 加速器再次提速 | 产品发布技术博客 | 2026-08-27 | [works/cerebras-cs4-translation.md](works/cerebras-cs4-translation.md) |
| 超快前沿推理：Cerebras 在 Hot Chips 2026 的深入解读 | 技术博客（Hot Chips 2026 / 晶圆级推理） | 2026-08-27 | [works/cerebras-hotchips-2026-ultrafast-inference-translation.md](works/cerebras-hotchips-2026-ultrafast-inference-translation.md) |
| FLINT：利用高带宽闪存高效实现容量可扩展的 LLM 推理加速 | 学术论文 | 2026-08-25 | [works/arxiv-2608-25062-translation.md](works/arxiv-2608-25062-translation.md) |
| TensorLift：通过 MLIR 语义提升从加速器 RTL 自动提取张量级 ISA 语义 | 学术论文 | 2026-04-15 | [works/arxiv-2604-13523-translation.md](works/arxiv-2604-13523-translation.md) |
| Zomboss：重新思考新兴加速器的智能体内核生成 | 学术论文 | 2026-08-01 | [works/arxiv-2608-00894-translation.md](works/arxiv-2608-00894-translation.md) |
| 层序反转：重新审视大语言模型中的潜在多跳推理 | 学术论文 | 2026-01-07 | [works/arxiv-2601-03542-translation.md](works/arxiv-2601-03542-translation.md) |
| 揭秘语言模型的强化学习后训练 | 学术论文 | 2026-08-24 | [works/arxiv-2608-24949-translation.md](works/arxiv-2608-24949-translation.md) |
| 前缀滑动：实现高效的测试时扩展 | 学术论文 | 2026-08-26 | [works/arxiv-2608-26070-translation.md](works/arxiv-2608-26070-translation.md) |
| 理解大语言模型推理的能耗扩展：跨上下文长度与注意力架构的研究 | 学术论文 | 2026-08-25 | [works/arxiv-2608-25096-translation.md](works/arxiv-2608-25096-translation.md) |
| SelfGraphRAG: 用合成问答生成弥合基于图的 RAG 中的监督空白 | 学术论文 | 2026-08-25 | [works/arxiv-2608-25123-translation.md](works/arxiv-2608-25123-translation.md) |
| 基于MLLM路由的异构集成模型：实现鲁棒的跨数据集图像分类 | 学术论文 | 2026-08-27 | [works/arxiv-2608-13463-translation.md](works/arxiv-2608-13463-translation.md) |
| Cocoon：基于相关噪声的差分隐私训练系统架构 | 学术论文 | 2026-07 | [works/osdi26-kim-donghwan-translation.md](works/osdi26-kim-donghwan-translation.md) |
| OSWorld-Human：计算机使用代理效率基准测试 | 学术论文 | 2026-05-18 | [works/osworld-human-translation.md](works/osworld-human-translation.md) |
| BOOST：面向低秩大语言模型的瓶颈优化可扩展训练框架 | 学术论文 | 2025-12-13 | [works/arxiv-2512-12131-translation.md](works/arxiv-2512-12131-translation.md) |
| SONAR：去中心化学习中的拓扑与协作基准测试 | 学术论文 | 2026 | [works/mlsys-2026-oral-3857-translation.md](works/mlsys-2026-oral-3857-translation.md) |
| CAKE：基于层级偏好的级联自适应KV缓存淘汰 | 学术论文 | 2025-03-16 | [works/cake-kv-cache-eviction-translation.md](works/cake-kv-cache-eviction-translation.md) |
| FlashInfer: 用于大语言模型推理服务的高效且可定制的注意力引擎 | 学术论文 | 2025-01-02 | [works/arxiv-2501-01005-translation.md](works/arxiv-2501-01005-translation.md) |
| 支持 100 波长复用的并行光计算 | 学术论文 | 2025 | [works/parallel-optical-computing-100-wavelength-translation.md](works/parallel-optical-computing-100-wavelength-translation.md) |
| 光子学迫使芯粒架构重新思考 | 技术报道 | 2026-08-31 | [works/photonics-forces-chiplet-rethink-translation.md](works/photonics-forces-chiplet-rethink-translation.md) |
| 利用原子-腔相互作用提供全光学非线性的量子光学神经网络 | 学术论文 | 2026-07-30 | [works/arxiv-2511-06167-translation.md](works/arxiv-2511-06167-translation.md) |
| 超越峰值 TOPS/W：混合数字、模拟与神经形态计算的系统级视角 | 学术论文 | 2026-08-04 | [works/hybrid-digital-analogue-neuromorphic-computing-translation.md](works/hybrid-digital-analogue-neuromorphic-computing-translation.md) |
| 多 GPU LLM 推理中 CPU 引发的性能下降特性分析 | 学术论文 | 2026-08-27 | [works/arxiv-2603-22774-translation.md](works/arxiv-2603-22774-translation.md) |
| Eidola：建模分布式 AI 工作负载中的多 GPU 网络通信流量 | 学术论文 | 2026-06-10 | [works/arxiv-2606-12638-translation.md](works/arxiv-2606-12638-translation.md) |
| OpenAI 让模型自我优化，GPT-5.6 价格降低 80% | 技术博客 | 2026-07-31 | [works/openai-gpt56-recursive-self-improvement-translation.md](works/openai-gpt56-recursive-self-improvement-translation.md) |
| 利用封装内光学和高带宽内存扩展路由器 | 学术论文 | 2026-02-11 | [works/arxiv-2602-10505-translation.md](works/arxiv-2602-10505-translation.md) |
| 神经形态架构作为计算神经科学的数值求解器 | 学术论文 | 2026-08-28 | [works/neuromorphic-architectures-numerical-solvers-translation.md](works/neuromorphic-architectures-numerical-solvers-translation.md) |
| 超越期待：RVV 1.0 在 HPC 中的真实性能基准测试 | 学术论文 | 2026-08-28 | [works/arxiv-2608-28097-translation.md](works/arxiv-2608-28097-translation.md) |
| MetaRSI / RSI²：面向递归自我改进系统本身的元递归自我改进系统 | 学术论文 | 2026-09-06 | [works/arxiv-2609-06396-translation.md](works/arxiv-2609-06396-translation.md) |
| Mie 光学计算 | 学术论文 | 2026-08-22 | [works/arxiv-2608-21891-translation.md](works/arxiv-2608-21891-translation.md) |
| 通过思维链向量投影实现轻量推理迁移 | 学术论文（CoT 向量跨模型投影迁移 / 推理优化） | 2026-11-25 | [works/cot-vector-projection-reasoning-transfer-translation.md](works/cot-vector-projection-reasoning-transfer-translation.md) |
| 高层代码，晶圆级性能 | 技术博客（编译器机制 + 应用基准） | 2026-11-16 | [works/cerebras-high-level-code-wafer-scale-translation.md](works/cerebras-high-level-code-wafer-scale-translation.md) |
| 如何循环你的 Transformer：循环缩放、专用化与并行推理 | 学术论文（循环 Transformer / 循环专用化 / 并行循环推理） | 2026-10-29 | [works/arxiv-2610-40325-translation.md](works/arxiv-2610-40325-translation.md) |
| 通过潜空间推理扩展测试时计算：一种循环深度方法 | 学术论文（循环深度 / 潜空间推理 / 测试时计算扩展） | 2025-02-07 | [works/recurrent-depth-latent-reasoning-translation.md](works/recurrent-depth-latent-reasoning-translation.md) |
| CellGemma：预测细胞响应，加速癌症研究 | 厂商研究博客（AI for Science / 细胞扰动响应预测 / 开放小模型能力边界） | 2026-12-01 | [works/deepmind-cellgemma-translation.md](works/deepmind-cellgemma-translation.md) |
| 没有验证器，就别谈循环 | 厂商技术博客（观点文 / 循环与验证 / 提示工程） | 2026-06-24 | [works/never-loop-without-verifiers-translation.md](works/never-loop-without-verifiers-translation.md) |

完整索引见 [references/articles.md](references/articles.md)

## 🛠️ 开发须知

仓库自带一致性检查脚本 `scripts/check-consistency.sh`，守护数量类漂移，覆盖八层校验：

- **C1** — `references/articles.md` 编号 1..N 连续
- **C2** — N 与下游 3 处声明同步（README、`prompts/deep-research-tracker.md` 头部、`references/AGENTS.md` 概览）。文件含独立行 `<!-- check-consistency: skip-count -->` 时豁免
- **C3** — `thinking/`、`feedback/` 的 `*.md` 实际数与 README 中"X 篇"声明一致
- **C4** — `works/*-translation.md` 文件数 ≡ 翻译计数所有声明（badges、`<details>` 摘要、Phase 5 注释、本文件 Phase 5 快照、READMEs 表格行数）
- **C5** — `references/articles.md` 末尾"不计入 N 篇"中的 N ≡ C1 权威值
- **C6** — 翻译流水线本地守卫：`translate/<...>/sources/<slug>/source-full.md` 存在时，对应 `01-analysis.md` 不得再声称"仅摘要页 / 建议补抓全文"。`translate/` 已 gitignore，CI 与干净 clone 自动 SKIP，仅本地有过程稿时触发
- **C7** — / `thinking/` / `feedback/` 正文不得裸写文库计数（"N 篇文章 / N 篇翻译 / N 大概念"）；历史性提法须带"写作时点 / 当时 / 此前 / 首批 / 首轮 / 截至 / 快照"限定词，否则去数字改链 `references/articles.md`
- **C8** — `works/*-translation.md` 必须在 frontmatter 声明 `pipelineRunId` 与 `pipelineSource`，防止绕过 `translate/<batch>/works-ready/` 直接写入正式档案

**首次 clone 后启用 pre-commit hook：**

```bash
git config core.hooksPath .githooks
```

启用后，每次 commit 涉及 README、`AGENTS.md`、`references/articles.md`、`references/AGENTS.md`、`prompts/deep-research-tracker.md`、或 `thinking/` / `feedback/` / `works/` 中的 `*.md` 时会自动跑检查；不涉及则不打扰。

**手动跑：** `bash scripts/check-consistency.sh`

**CI 兜底：** 即使本地未启用 hook，GitHub Actions（`.github/workflows/consistency.yml`）会在每次 push / PR 时跑同一脚本（不做路径过滤，保证分支保护的必需检查总能得到上报）。本地 hook 是开发期反馈，CI 才是真正的合并门。

详情见根 `AGENTS.md` 的"机械化检查"段。

## 🤖 自动化策展

> 这个仓库通过智能体实现大模型技术进展的自动化收录。
>
> 收录流程固化为 skill 流水线 [`curate-research`](.claude/skills/curate-research/SKILL.md)：评审由并行 agent 自动完成，`scripts/check-consistency.sh` 守护计数一致性，而"是否收录"的决策权始终由人类掌握。
