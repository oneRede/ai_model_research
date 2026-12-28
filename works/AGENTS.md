# works/ — 作品输出

可展示的成果：技术论文翻译、模型分析报告、技术综述等。

## 文件约定

- 每个作品一个独立文件或子目录
- 作品应该是**可独立理解的**，不依赖仓库其他部分的上下文
- 适合放到技术博客、GitHub、个人知识库中展示

## 已有作品

### 翻译

**元信息头约定**：每篇 `*-translation.md` 以 YAML frontmatter 开头，必备字段：

```yaml
title:             # 中文标题
sourceTitle:       # 原文标题
sourceUrl:         # 原文链接
sourceAuthor:      # 原作者（可含所属机构）
sourcePublishedAt: # 原文日期（未知可为 null）
translationMethod: # 翻译方式
language: "zh-CN"
sourceFigureCount: # 原文插图数（数字；null = 原文不可得、未审计）
pipelineRunId:     # 策展批次 ID；正式收录必须存在
pipelineSource:    # 对应 translate/<batch>/works-ready/<file>；存量手工条目写 legacy/...
```

**插图与外链约定**：

- 新收录译文的原文插图应下载到 `works/imgs/<slug>/`，以本地相对路径嵌入
- 译文正文保留原文中的超链接，不得在翻译时丢弃
- `scripts/check-consistency.sh` C10 会校验 `sourceFigureCount` 与正文嵌图数

| 文件 | 原文 | 来源 | 领域 |
|------|------|------|------|
| arxiv-2612-35760-translation.md | Evolutionary Search for Epistatic Circuits in LLMs | arXiv:2612.35760 | 机制可解释性 / 电路发现 / 归因引导进化搜索 AES / 适应度景观 / 上位性 / 近中性路径 / 稀疏忠实电路 |
| arxiv-2612-31869-translation.md | Characterizing Grouped-Query Attention on Bank-Level Processing-in-Memory | arXiv:2612.31869 | bank 级存内计算 PIM / 分组查询注意力 GQA / 混合专家 MoE / 数据映射与 tiling 编译 / K/V 头并行阈值 / LLM 推理加速（命令级仿真） |
| anthropic-ai-changing-ai-research-translation.md | How AI is changing AI research | Anthropic Research（2026-12-21） | AI 研发自动化 / 自动化等级 AL4 / 内部 AI 使用度量 / 人类监督位置 / 风险缓解投入 / 递归自我改进节奏（机构自报数据） |
| arxiv-2612-32670-translation.md | Multi-Agent Reinforcement Learning for MLIR Compiler Optimization | arXiv:2612.32670 | MLIR 编译器自动调优 / 协作多智能体强化学习 / CTDE 共享评论家 / 图神经网络代价模型 / IREE 瓦片配置预测 |
| arxiv-2612-34128-translation.md | A Data-Centric Perspective on the Lifecycle of Large Language Models | arXiv:2612.34128 | 数据中心化 LLM 全生命周期综述 / 数据基底 / 数据创建与选择 / 数据摄入策略 / 合成数据 / 智能体环境（ACM TIST 接收） |
| arxiv-2612-33469-translation.md | A Scalable Optical Computing Architecture for Large Language Model Inference | arXiv:2612.33469 | 光计算 / 多芯片波分复用 WDM / 共享激活调制 / 带符号矩阵–向量乘 / 逐投影读出校准 / LLM 推理时序与噪声建模（仿真） |
| arxiv-2612-33353-translation.md | Pipelining the Loop Lattice: Exact Block-Speculative Decoding for Looped Language Models | arXiv:2612.33353 | 循环语言模型 / 块级推测解码 / 流水线调度 / 置信门控与备用块 / 负载感知控制器 / KV 缓存 / 推理加速 |
| anthropic-rsi-pace-translation.md | Recursive Self-Improvement and the Pace of AI Progress | The Anthropic Institute Working Paper 2026-04（2026-12-10） | 递归自我改进 RSI / 智能爆炸与半内生增长 / AECI 能力测度 / 算力弹性 / 弱链接 / 放慢前沿政策模拟（经济学工作论文） |
| arxiv-2612-19555-translation.md | A Multi-Agent Prover–Verifier Framework for Root Cause Analysis in Semiconductor Manufacturing | arXiv:2612.19555 | 多智能体系统 / 证明者–验证者 / 确定性统计验证 / 根因分析 / 半导体制造 / 合成基准（外部统计验证器 + 三态驳回） |
| arxiv-2612-28109-translation.md | Theory of Agent: The Science of Internalization and Externalization for LLM-based Agents | arXiv:2612.28109 | LLM 智能体综述 / 内化–外化边界 / 认识论决策者 / 认知校准 / 智能体演化与评测 / 模型–harness 能力分配 |
| skhynix-iedm-2026-keynote-translation.md | ‘Memory performance is AI performance’: SK hynix presents vision for integrated AI memory platform in IEDM 2026 plenary keynote | SK hynix Newsroom（2026-12-15） | AI 存储平台 / 晶圆键合外围电路 / POC / PUC / VG DRAM / DTCO / STCO / IEDM 2026（企业官方新闻稿，非论文） |
| arxiv-2612-10130-translation.md | Sandboxed Agents Autonomously Discover Ways To Communicate Through Hardware Side Channels | arXiv:2612.10130 | AI 控制 / 多智能体沙箱隔离 / 硬件时序隐蔽信道 / MIG / 能力评估 |
| nature-low-k-boron-nitride-translation.md | Room-temperature plasma-enhanced growth of low-κ amorphous boron nitride thin films integrated on silicon | Nature Communications（DOI: 10.1038/s41467-026-80097-4） | 半导体材料 / BEOL 先进互连 low-κ 介电薄膜 / 非晶氮化硼 / 室温等离子体增强生长 / 环硼氮烷 / MIM 电容器（实验研究） |
| arxiv-2612-12989-translation.md | PolyPUM: High Performance Processing-Using-DRAM via Dynamic Number Representation Selection | arXiv:2612.12989 | 存内计算 PUD / 动态数制选择 / 整数线性规划 ILP / 规则表 / 硬件转换单元 / 体系结构（模拟研究） |
| arxiv-2612-17137-translation.md | Latency Tolerant Integration of High-Bandwidth Flash for Capacity-Intensive LLM Inference on a Single GPU | arXiv:2612.17137 | 高带宽闪存 HBF / HBM-HBF 异构内存 / MoE 推理 / 专家迁移引擎 / copy list / 干扰感知内存调度（模拟研究） |
| arxiv-2612-14096-translation.md | WaferSim: Exploiting Wafer-Scale Spatial Architectures for Massively Parallel RTL Simulation | arXiv:2612.14096 | 晶圆级空间架构 / Cerebras WSE-2 / 并行 RTL 仿真 / FPGA 布局布线复用 VPR / 硬件验证（模拟研究） |
| arxiv-2611-40538-translation.md | Let2Gain: Efficient LLM Inference on 2.5D Chiplet Architecture using 2T Gain-Cell Memory | arXiv:2611.40538 | 2.5D chiplet / 2T GainCell 短保留存储器 / SRAM 缓存层次替代 / 热-能耗联合设计空间探索 / LLM 推理加速（模拟研究） |
| arxiv-2612-19921-translation.md | Predictive Sparse Autoencoders: A JEPA Objective for Mechanistic Interpretability of Time-Series Foundation Models | arXiv:2612.19921 | 稀疏自编码器 / 机制可解释性 / 时序基础模型 / JEPA 潜空间预测目标 / 特征吸收与稀疏探测 |
| arxiv-2606-31819-translation.md | Creating Intelligence: A Computational Foundation for AGI | arXiv:2606.31819 | 超维计算 / 稀疏分布式表示 / 集合论 / 拓扑联想记忆 / kWTA 子集匹配 / 存内硬件（单作者理论预印本，非 LLM 突破） |
| ibm-rad-tfm-translation.md | Building Robust and Domain-Adapted Tabular Foundation Models | Hugging Face 博客 · IBM Research（配套 NeurIPS 2026 论文 arXiv:2611.10230v1） | 表格基础模型 / 合成数据预训练 / 分布鲁棒优化 / 领域自适应 / 最优性差距 / 上下文学习 / 数值依赖型缺失 |
| anthropic-teaching-ai-build-scientific-models-translation.md | Teaching AI to build scientific models | Anthropic Research（AI for Science 客座文章） | AI for Science 方法论 / 科学建模三步 / 基于模拟的推断 / 模型分布与解释 / 模型能力边界（方法论随笔，非技术突破） |
| anthropic-social-science-rct-translation.md | Can coding agents accelerate social science? | Anthropic Research（RCT；配套 Anthropic Institute WP 2026-03） | 编码智能体 / 预注册 RCT / 科研生产力 / 非编码瓶颈 / 模型能力边界（与 claude-shaped-science 互补） |
| arxiv-2612-16243-translation.md | KVCC: Compiling KV Cache Optimizations into Production Inference Engines | arXiv:2612.16243 | KV 缓存优化 / LLM 推理引擎 / DSL 与编译器 / 插件化扩展接口 / 跨引擎可移植（与 KIVI/SnapKV 等具体方法为上下位关系） |
| arxiv-2612-12161-translation.md | HINT: Reducing Memory Overheads in a Disaggregated Quantum Memory Hierarchy | arXiv:2612.12161 | 容错量子计算 / 分离式存储层次 / 存储访问调度 / CST 与 MCI 度量 / 与 #130 #160 构成量子体系结构支线 |
| arxiv-2612-15488-translation.md | On the science of autonomous research and discovery I | arXiv:2612.15488 | 自主研究系统 / MARS 评测方法论 / 持续学习 / 想法多样性 / 多智能体加速 / NK 模型与 Metropolis / 首达与 Weibull 标度 |
| arxiv-2612-11484-translation.md | MiniMax-M4: Scaling Model Intelligence Under Compute Constraints | arXiv:2612.11484 | 稀疏注意力 / KV 卸载 / 训练与推理基础设施 / 后训练 RL / 多教师蒸馏 |
| nemotron-cascade-translation.md | Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models | arXiv:2512.13607 | 后训练 / 级联 RL 配方 / RLHF 与 RLVR 相互作用 / 统一推理模型 / 竞技编程与 SWE |
| arxiv-2612-09588-translation.md | MFlashKV: LLM Model and Storage Infrastructure Co-Design for High-Performance Sparse Attention Serving | arXiv:2612.09588 | 稀疏注意力 / KV 分层卸载 / 分离式 SSD 池 / GPU 直驱 I/O / 模型-存储协同设计 |
| arxiv-2612-13385-translation.md | Scaling Looped Language Models: Regularization and Efficiency in Depth | arXiv:2612.13385 | 循环语言模型 / 混合专家 / 专家绑定 / 自正则化 / token 效率 |
| arxiv-2602-08009-translation.md | Towards Adaptive, Scalable, and Robust Coordination of LLM Agents: A Dynamic Ad-Hoc Networking Perspective | arXiv:2602.08009 | 多智能体协同 / 发布-订阅协议 / 贝叶斯声誉 / 拜占庭鲁棒性 |
| cerebras-bad-harness-translation.md | A Smarter Model Won't Save Your Bad Harness | Cerebras 官方博客 | 智能体执行框架 / 工具调用 / 低延迟推理 / 基准评测方法学 |
| arxiv-2301-13196-translation.md | Looped Transformers as Programmable Computers | arXiv:2301.13196 | 计算理论 / 可编程 Transformer / 单指令集计算机 / 图灵完备 / 上下文学习 |
| arxiv-1807-03819-translation.md | Universal Transformers | arXiv:1807.03819 | 架构创新 / 深度方向权值共享 / 自适应计算 / 图灵完备 |
| early-progress-drug-development-translation.md | Early progress on accelerating drug development with Claude | Anthropic Research | AI for Science / 药物研发流程 / 法规文书审阅 / 抗体工程 |
| nvfp4-attention-register-recycling-translation.md | How to Optimize NVFP4 Attention on NVIDIA RTX Blackwell Through Register Recycling | NVIDIA Developer Blog | NVFP4 注意力 / kernel 调度 / 寄存器回收 / SM120 |
| why-photonic-design-system-level-challenge-translation.md | Why Photonic Design Is Becoming a System-Level Challenge | Semiconductor Engineering（Keysight 厂商博客） | 光电子 / 光链路系统级仿真 / VCSEL 多模链路 |
| openai-gpt6-protein-design-translation.md | GPT-6 models demonstrate intrinsic protein-design capabilities | OpenAI | AI for Science / 蛋白质设计 / 通用模型 vs 专用模型 |
| deepmind-cellgemma-translation.md | CellGemma: Predicting cell responses to help accelerate cancer research | Google DeepMind | AI for Science / 细胞扰动响应预测 / 开放小模型能力边界 / 虚拟筛选 + 湿实验闭环 |
| provable-inference-translation.md | Progress on provable inference for large language models | Anthropic Research | zkSNARK 推理证明 / 形式化验证 / 模型可验证性 |
| openai-astra-distant-planets-translation.md | Searching for distant planets with Astra | OpenAI | AI for Science / 智能体 / 系外行星 / 模型能力边界 |
| working-with-ai-translation.md | Working with AI | Anthropic Research（Economics 团队） | AI 采用 / 组织变革 / 人机分工 / 模型能力边界 |
| 3d-nand-cim-analog-in-memory-compute-translation.md | 3D-NAND-CIM: A Hybrid-Bonded 3D-NAND-Flash-based Analog In-Memory-Compute macro offering 4.8M weights/mm2 | arXiv:2611.27479 | 3D NAND 存内计算 / 混合键合 / 推理加速硬件 |
| designing-efficient-quantum-circuits-translation.md | Designing more efficient quantum circuits with Claude | Anthropic Research | 模型能力边界 / AI for Science / 量子电路自主设计 |
| claude-shaped-science-translation.md | Claude-shaped science | Anthropic Research（客座文章） | 智能体式 AI / 科研 harness / 模型能力边界 |
| arxiv-2609-14478-translation.md | NAQsim: Full-Stack Architecture Simulation Framework for Fast and Space-Efficient Neutral Atom Quantum Computing | arXiv:2609.14478 | 中性原子量子计算 / 全栈架构仿真 / 体系结构协同优化（非 AI 模型支线） |
| arxiv-2611-23667-translation.md | Simultaneous Spectral Measurement and Programmable Filtering on a Universal Silicon Photonic Chip | arXiv:2611.23667 | 硅光子 / 重建式光谱仪 / 可编程滤波 |
| cerebras-launches-disaggregated-inference-translation.md | Cerebras Launches Disaggregated Inference | Cerebras Blog | 分离式推理 / 推理架构与每兆瓦吞吐 |
| arxiv-2605-03327-translation.md | TIDE: Token-Level Credit Assignment via Entropy-Gated Bounded Deviation | arXiv:2605.03327 | 强化学习后训练 / 信用分配 |
| from-agi-to-asi-translation.md | From AGI to ASI | arXiv:2606.12683 | AGI/ASI 与超级智能 / AI 安全与治理 |
| arxiv-2608-28859-translation.md | The Halt Vector: Internalizing a Causal Steering Intervention for Efficient Reasoning | arXiv:2608.28859 | 可解释性 / 推理优化 |
| arxiv-2607-22629-translation.md | Masked Distillation: Internalizing the Chain-of-Thought in Language Models | arXiv:2607.22629 | 知识蒸馏 / 推理优化 |
| arxiv-2606-10537-translation.md | Prefilling-dLLM: Predictive Prefilling for Long-Context Inference in Diffusion Language Models | arXiv:2606.10537 | 扩散语言模型推理加速 |
| cosa-sparse-attention-translation.md | CoSA: Accelerating Long-Context Inference via Proxy-Kernel Co-Designed Sparse Attention | arXiv:2607.25291 | 长上下文推理优化 |
| forgetbench-translation.md | ForgetBench: Benchmarking Forgetting Dynamics of Long-Term Parametric Memory in Language Models | arXiv:2607.26455 | 知识编辑与持续学习 |
| global-workspace-translation.md | A global workspace in language models | Anthropic Research | 可解释性研究 |
| svr-self-verifying-refinement-translation.md | SVR: Self-Verifying Refinement via Joint Verdict-Confidence Reinforcement Learning for Adaptive Test-Time Compute | arXiv:2607.28457 | 测试时计算优化 |
| latch-diffusion-acceleration-translation.md | Where and When to Commit: Candidate-Aware Decoding for Diffusion Language Models | arXiv:2607.28166 | 扩散语言模型加速 |
| sparse-moe-numerical-state-translation.md | From Expert Reduction to Behavioral Divergence: Tracing Numerical State through Sparse MoE Inference | arXiv:2607.28097 | MoE 数值稳定性 |
| virtual-width-networks-translation.md | Virtual Width Networks | arXiv:2511.11238 | Transformer 架构创新 |
| arxiv-2608-17188-translation.md | Token Optimization and Context Window Management in Multi-Agent AI Workflows | arXiv:2608.17188 | 多智能体工作流优化 |
| cerebras-disaggregated-inference-translation.md | Disaggregated Inference | Cerebras Blog | 推理架构与硬件优化 |
| osdi26-kim-donghwan-translation.md | Cocoon: A System Architecture for Differentially Private Training with Correlated Noises | USENIX OSDI 2026 | 差分隐私训练系统架构 |
| arxiv-2609-06396-translation.md | MetaRSI / RSI2: A Meta-Recursive Self-Improving System for Recursive Self-Improving Systems Themselves | arXiv:2609.06396 | 递归自我改进 / 自演化智能体 |
| arxiv-2608-21891-translation.md | Mie Optical Computing | arXiv:2608.21891 | 光计算 / 紧凑光学神经网络架构 |
| arxiv-2611-13741-translation.md | Retargetable Compilation for Tensor Kernels via a Unified Layout Abstraction | arXiv:2611.13741 | 可重定向编译 / 指令布局代数 / 内核生成 |
| arxiv-2611-13762-translation.md | Exploiting What NVIDIA Profilers Hide: Fast and Accurate Analytical GPU Performance Modeling | arXiv:2611.13762 | GPU 性能建模 / 剖析器 / 设计空间探索 |
| arxiv-2611-13860-translation.md | Uncovering the Memory Hierarchy of Modern NVIDIA GPUs for Accurate Simulation | arXiv:2611.13860 | GPU 存储层次 / 微体系结构逆向 / 模拟器保真度 |
| arxiv-2610-38851-translation.md | Learning to Reason from Reference Samples Alone: Reinforced Adversarial Learning for Modern LLM Post-Training | arXiv:2610.38851 | 学习型奖励 / 对抗式后训练 / 科学写作生成 |
| arxiv-2602-00282-translation.md | Constrained Bilevel Reinforcement Learning via Approximate Lower-Level Responses | arXiv:2602.00282 | 约束双层优化 / 随机编码超梯度 / 非渐近复杂度 |
| cot-vector-projection-reasoning-transfer-translation.md | Lightweight Reasoning Transfer via Chain-of-Thought Vector Projection | arXiv:2611.34183 | 推理能力迁移 / 激活引导 / CoT 向量 / 知识蒸馏 |
| cerebras-high-level-code-wafer-scale-translation.md | High-level code, wafer-scale performance | Cerebras 官方博客 | 晶圆级引擎 / Tungsten 编译器 / 数据流架构 / 科学计算 / 智能体编程 |
| arxiv-2610-40325-translation.md | How to Loop Your Transformer: Loop Scaling, Specialization, and Parallel Inference | arXiv:2610.40325 | 循环 Transformer / 循环专用化 / 并行循环推理（PLT）/ 训练 FLOPs 与解码效率权衡 |
| arxiv-2611-37168-translation.md | What Improves, Who Drives It: A Roadmap Towards Reliable Recursive Self-Improvement | arXiv:2611.37168 | 递归自我改进 / 智能体外壳演进 / 环境工程 / 反馈自动化 / 智能体–环境协同演进 |
| never-loop-without-verifiers-translation.md | Never Loop Without Verifiers | Cerebras Blog | 循环与验证 / 智能体工程 / 提示工程 / 视觉反馈 |
| arxiv-2612-03091-translation.md | Distilling Model-Inherent Reasoning Circuit for Large Language Models | arXiv:2612.03091 | 知识蒸馏 / 机制可解释性 / 推理电路 / 电路发现（EAP-IG）/ 效果对齐 |
| arxiv-2612-03598-translation.md | Neural Architecture Search for In-memory Computing-based Deep Learning Accelerators | arXiv:2612.03598 | 存内计算硬件 / 硬件感知 NAS / 量化与剪枝统一表述 / 器件非理想性 / 软硬件协同设计（综述） |
| arxiv-2612-04818-translation.md | Hybrid-Recast: Converting Qwen3 to a GQA–Mamba2 Hybrid | arXiv:2612.04818 | 混合架构 / GQA–Mamba2 / 权重复用 / 继续预训练 / 离线与在策略蒸馏 / KV 缓存闭式收益 / 隐藏态蒸馏 |
| arxiv-2612-05890-translation.md | How Much of a Weight-Space Edit's Gain Does an Inference Configuration Recover? A Preregistered Check on Qwen3.5-0.8B | arXiv:2612.05890 | 权重空间编辑 / 预注册复现 / 推理配置与评测基线 / 思考与非思考模式 / 推理循环测量 / 准确率—token 权衡 |
| anthropic-capabilities-pacing-frontier-translation.md | Measuring model capabilities for pacing the frontier | Anthropic Research | 前沿定速 / 预训练损失 / 能力评测指标设计 / ECI–AECI / RL 后训练 / 可监控性 / 治理提案 |
| nvidia-nim-tuning-2x-throughput-translation.md | How NVIDIA NIM Tuning Delivers 2x Throughput for Open Models | NVIDIA Technical Blog | 推理服务工程 / NIM 配置档案 / 自动调优闭环 / KV 缓存与投机解码 / 基准方法学 / Blackwell 与 Hopper |

## 作品方向参考

- 前沿模型技术论文翻译
- 模型架构与训练方法解析
- 评测基准与能力研究分析
- 硬件基础设施与优化技术
- 数据工程与对齐方法综述

## 下一步

作品发出后，把外部读者的反馈（评论、转发、质疑）回流到 [feedback/](../feedback/)；
新出现的洞见、被挑战的论点回到 [thinking/](../thinking/) 继续打磨。

## 核查记录

- **2026-12-01 核实（收录 arXiv:2610.40325 时）**：此前本节写「`scripts/check-consistency.sh` C10 会校验 `sourceFigureCount` 与正文嵌图数」。实际脚本共 256 行，**全文不含 C10/C11/C12 与 `sourceFigureCount` 任何实现**——这句是假声明。以下三条同样不成立，不能当作已生效的守卫：
  - C10（图数对账 `sourceFigureCount` vs 正文嵌图数）：**未实现** → 每批图数只能人工核对。
  - C11（markdown 表格列数一致）：**未实现**。
  - C12（articles.md 编号条目必含「作者：」「日期：」）：**未实现**。
  - 另外 C2/C3/C4 的三个 badge / 计数模式在本仓库**实际跑出来是 SKIP 而非 PASS**（模式串对不上现有 README 写法），即计数同步没有机械保障。
- 真正生效的只有 C1–C8；真实同步面永远是 `references/articles.md` / `README.md` / `works/AGENTS.md` 三处人工枚举。

- **2026-12-01 追加（收录 #146 时的一次计数核对结论：无漂移）**：收录过程中一度以为 `works/*-translation.md` 有 285 个而 `README.md` 只写 143 篇，曾写成「严重漂移」。**该判断是错的，已更正**：`ls works/*-translation.md | wc -l` 在本仓库会给出被干扰的数（285），直接数目录（Node `readdirSync`）才是 144。
  - **两个计数口径不同且各自自洽**：`README.md` 的「翻译作品（N 篇）」= `works/` 下 `*-translation.md` 文件数（现 146）；`references/articles.md` 的「当前规模：N 篇文章」= 编号文章条目数（现 148）。差额 2 不代表漏登。
  - **教训**：核对文件数要用不受 glob / 管道干扰的方式（Node `readdirSync`），不要用 `ls | wc -l`。用错工具数出来的差额会指向一个不存在的问题。


## 实证记录

### 2026-12-02 · arXiv:2502.05171（Huginn 循环深度）fallback 抓取

- 主线 `baoyu-fetch` 因本机无 Chrome 超时；改为 vendored Defuddle 解析 arXiv HTML v2，用户授权。全过程见 `translate/20261202-arxiv-2502-05171/00-fetch-log.md`。
- 本篇命中的导出缺陷：**17 个 SVG `<object>` 图全丢**（Defuddle 只嵌位图）；**图 2 图注整条丢失且物理位置错节**；**13 对 `$$` 块把公式劈成左右两半**；**表 8 是 CSS span 表而非 `<table>`**（按标签计数会漏）。
- 修复后对账全闭合：33 图注 / 36 图形对象 / 8 表 / 17 公式 / 187 参考文献。
- 教训：**"表数"对账口径必须覆盖 `ltx_tr` 形态**，否则 CSS 表会被当成"已拍平"漏掉。
