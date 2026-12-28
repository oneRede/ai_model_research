# 文章索引

> **本文件是文章索引与计数的唯一权威源（single source of truth）。**
>
> **计数规则（machine-checkable）：**
> 一篇文章 = 一个 `### N. {标题}` 形式的编号小节，且不属于本文末尾的"已跟踪产品 / 项目"段落。
> 占位条目（"未找到 / 待补充"）**不写在编号正文里**，而是统一进 `references/AGENTS.md` 的"待补充"列表，避免污染计数。
> 全局连续编号（不按脉络重置），最大编号 = 文章总数。
>
> **下游引用都是本文的冗余缓存：** 根 `README.md` / `README.en.md` 的 badge、`prompts/deep-research-tracker.md` 的去重清单、`references/AGENTS.md` 的概览表。
> 新增/删除文章时，必须**同一次提交**更新本文 + 所有下游缓存。
>
> **当前规模：189 篇文章**。最近一次同步：2026-12-28。

---

## 📚 文章索引

### 1. Kimi K3：开放前沿智能

- **原标题**：KIMI K3: OPEN FRONTIER INTELLIGENCE
- **作者**：Kimi 团队（月之暗面 Moonshot AI）
- **日期**：2026-07-27
- **类型**：技术报告
- **来源**：arXiv:2607.24653v1
- **译文**：[works/kimi-k3-open-frontier-intelligence.md](../works/kimi-k3-open-frontier-intelligence.md)
- **原文**：https://arxiv.org/abs/2607.24653v1
- **核心创新**：
  - 2.8T 参数 MoE 模型，104B 激活参数，100 万 token 上下文
  - Kimi Delta 注意力（KDA）：混合线性注意力机制
  - 注意力残差（AttnRes）：跨层信息流
  - 稳定潜在混合专家：896 路由专家 + 分位数均衡
  - MXFP4/MXFP8 量化感知训练
  - 百万 token 智能体强化学习
- **技术价值**：S 级（全球首个开放 3T 级模型，开源前沿重大突破）

### 2. 在 NVIDIA GB300 NVL72 上创造 MoE 预训练世界记录

- **原标题**：Setting a World Record for MoE Pre-Training on NVIDIA GB300 NVL72
- **作者**：Kirthi Devleker
- **日期**：2026-07-21
- **类型**：官方技术博客
- **来源**：NVIDIA Technical Blog
- **译文**：[works/nvidia-gb300-moe-training-world-record.md](../works/nvidia-gb300-moe-training-world-record.md)
- **原文**：https://developer.nvidia.com/blog/setting-a-world-record-for-moe-pre-training-on-nvidia-gb300-nvl72/
- **核心创新**：
  - 1,648 TFLOPs/GPU 训练性能世界记录（DeepSeek-V3 671B）
  - 3× 性能提升（GB300 vs GB200）
  - 第五代 NVLink：1.8 TB/s 单 GPU 带宽，130 TB/s 全对全
  - 算法-系统协同设计
  - 6 个月内软件优化 1.5× 性能提升
  - 框架优化：Megatron Core、TorchTitan（6×）、JAX（10×）
- **技术价值**：A 级（MoE 训练基础设施新标杆）

### 3. 大规模隐藏解码：大语言模型的潜在计算扩展

- **原标题**：Hidden Decoding at Scale: Latent Computation Scaling for Large Language Models
- **作者**：WeChat AI Team（微信 AI 团队）
- **日期**：2026-07-09
- **类型**：学术论文
- **来源**：arXiv:2607.08186
- **译文**：[works/hidden-decoding-at-scale.md](../works/hidden-decoding-at-scale.md)
- **原文**：https://arxiv.org/abs/2607.08186
- **核心创新**：
  - Hidden Decoding：序列长度扩展方法（固定 Transformer 骨干）
  - Stream-Factorized Attention：注意力成本从 O(n²) 降至 O(n)
  - 首个在 100B+ MoE 规模展示的序列扩展方法
  - 在 WeLM-HD4-80B 和 WeLM-HD4-617B 上验证
  - 扩展因子 n=1→2→4→8，增益单调增长
  - 与流水线并行兼容，解决循环模型扩展难题
- **技术价值**：A 级（新的模型扩展范式）

### 4. OlmoEarth 平台：行星级地理空间推理

- **原标题**：The OlmoEarth Platform: Geospatial inference at planetary scale
- **作者**：Allen Institute for AI
- **日期**：2026-07-28
- **类型**：技术博客
- **来源**：Allen Institute for AI Blog
- **译文**：[works/olmoearth-infrastructure-translation.md](../works/olmoearth-infrastructure-translation.md)
- **原文**：https://allenai.org/blog/olmoearth-infrastructure
- **核心创新**：
  - OlmoEarth Run：行星级地理空间推理执行层
  - 三阶段流水线：CPU 预处理 → GPU 推理 → CPU 后处理
  - 大规模并行：19,600 CPUs + 994 GPUs，155× 加速（4,737h → 30.5h）
  - 容错设计：幂等任务、自动重试、多源回退
  - 成本效率：每平方公里不到一美分，大陆级推理约一天
  - 元数据索引：避免压垮外部 STAC API，窗口化读取云优化格式
- **技术价值**：A 级（地球观测基础模型工业级部署架构）

### 5. CoSA：通过代理-内核协同设计的稀疏注意力加速长上下文推理

- **原标题**：CoSA: Accelerating Long-Context Inference via Proxy-Kernel Co-Designed Sparse Attention
- **作者**：Yufei Xue, Lin Niu, Hong Liu 等（腾讯）
- **日期**：2026-07-28
- **类型**：学术论文
- **来源**：arXiv:2607.25291
- **译文**：[works/cosa-sparse-attention-translation.md](../works/cosa-sparse-attention-translation.md)
- **原文**：https://arxiv.org/abs/2607.25291
- **核心创新**：
  - 代理-内核协同设计的两阶段稀疏注意力
  - 内核感知代理（KAP）：利用 OSM 行最大值标志重排序键块
  - 有序跳过内核（OSK）：动态跳过低贡献块
  - 性能突破：128K 上下文下 4.93× 注意力加速，2.53× TTFT 减少
  - 在 RULER 和 LongBench-v2 上以最低预算达到最高准确率
- **技术价值**：S 级（长上下文推理优化的重大突破，系统-算法协同设计范式）

### 6. ForgetBench：大语言模型长期参数记忆遗忘动态基准

- **原标题**：ForgetBench: Benchmarking Forgetting Dynamics of Long-Term Parametric Memory in Language Models
- **作者**：Ruxi Gu, Zhenliang Zhang, Wei Wang
- **日期**：2026-07-29
- **类型**：学术论文
- **来源**：arXiv:2607.26455
- **译文**：[works/forgetbench-translation.md](../works/forgetbench-translation.md)
- **原文**：https://arxiv.org/abs/2607.26455
- **核心创新**：
  - ForgetBench 基准：首个系统性评估 LLM 持续知识编辑中遗忘行为的框架
  - 双范式评测：concept-based QA（孤立事实）+ scenario-based QA（关系知识）
  - 时序编辑框架：使用时序有序的知识流进行顺序编辑
  - 统一评估指标：temporal decay（时间衰减）、retention strength（保留强度）、cross-instance stability（跨实例稳定性）
  - 实证发现：现有知识编辑方法难以平衡长期保留与泛化质量
- **技术价值**：A 级（知识编辑领域新评测基准，填补持续学习评估空白）

### 7. 语言模型中的全局工作空间

- **原标题**：A global workspace in language models
- **作者**：Anthropic AI 团队
- **日期**：2026 年
- **类型**：可解释性研究报告
- **来源**：Anthropic 官方研究博客
- **译文**：[works/global-workspace-translation.md](../works/global-workspace-translation.md)
- **原文**：https://www.anthropic.com/research/global-workspace
- **核心创新**：
  - 发现 J-空间（雅可比空间）：Claude 的内部"思维工作空间"
  - 雅可比透镜（Jacobian lens）技术：揭示模型未输出的内部思维
  - 全局工作空间理论在 LLM 的验证：5 大功能特性（可报告、可控制、用于推理、灵活复用、区别自动处理）
  - 实际监控应用：检测测试意识、数据造假、恶意目标
  - 意识问题讨论：通达意识 vs 现象意识，与神经科学的双向启发
- **技术价值**：S 级（可解释性研究重大突破，AI 对齐与安全的实用工具）

### 8. SVR：通过联合判定-置信度强化学习实现自适应测试时计算的自我验证精炼

- **原标题**：SVR: Self-Verifying Refinement via Joint Verdict-Confidence Reinforcement Learning for Adaptive Test-Time Compute
- **作者**：Hongyu Chen, Liang Lin, Guangrun Wang（中山大学）
- **日期**：2026-07-30
- **类型**：学术论文
- **来源**：arXiv:2607.28457
- **译文**：[works/svr-self-verifying-refinement-translation.md](../works/svr-self-verifying-refinement-translation.md)
- **原文**：https://arxiv.org/abs/2607.28457
- **核心创新**：
  - 自我验证精炼（SVR）：无预言机的多轮强化学习框架
  - 联合判定-置信度输出：每轮生成（解决方案 + Correct/Incorrect/Unsure 判定 + 0-1 置信度）
  - 自适应停止规则：仅当判定为 Correct 且置信度 ≥ 阈值时保留答案
  - 基于 GRPO 的固定视界训练：整合求解、自我验证和格式奖励
  - Qwen3.5-2B 在 7 个数学推理基准上达到 0.563 准确率，平均 2.99 轮推理
  - 超越固定预算和预言机引导基线，token 消耗仅为十样本投票的 51%
- **技术价值**：S 级（测试时计算自适应分配的重大突破，无需外部验证器）

### 9. LATCH：扩散语言模型的候选感知解码

- **原标题**：Where and When to Commit: Candidate-Aware Decoding for Diffusion Language Models
- **作者**：Chia-Ming Lee, Ming-Ching Chang, Xin Li, Yu-Lun Liu, Chih-Chung Hsu
- **日期**：2026-07-30
- **类型**：学术论文
- **来源**：arXiv:2607.28166
- **译文**：[works/latch-diffusion-acceleration-translation.md](../works/latch-diffusion-acceleration-translation.md)
- **原文**：https://arxiv.org/abs/2607.28166
- **核心创新**：
  - 双轴解耦设计：CVC（置信度验证提交）控制全局终止，BWEC（分块提前提交）控制局部加速
  - 候选感知提前退出：动态提取候选答案，验证置信度 + argmax 稳定性
  - 任务相关稳定化时机：短答案 s_0.9=0.04 vs 长推理 s_0.9=0.96
  - 单套超参数跨任务/模型通用：无需针对任务或模型调优
  - 短答案任务：9.3-17.8× TPS 加速，长推理任务：2.0-3.3× TPS 加速
  - 在 11 任务、2 模型（LLaDA/Dream）上保持准确率 ±2.0 点以内
- **技术价值**：S 级（扩散语言模型推理加速重大突破，训练无关优化新范式）

### 10. 从专家归约到行为分歧：追踪稀疏 MoE 推理中的数值状态

- **原标题**：From Expert Reduction to Behavioral Divergence: Tracing Numerical State through Sparse MoE Inference
- **作者**：Tianyang Zhu（独立研究者）
- **日期**：2026-07-30
- **类型**：学术论文
- **来源**：arXiv:2607.28097
- **译文**：[works/sparse-moe-numerical-state-translation.md](../works/sparse-moe-numerical-state-translation.md)
- **原文**：https://arxiv.org/abs/2607.28097
- **核心创新**：
  - 揭示数学上等价的专家归约顺序在有限精度下产生可观测的不同执行结果
  - 四种聚合方案（P32/C/A/B）：分离操作数表示与累加器精度的影响
  - 事件方向分化：中文提示"朋友昨天打来电话"产生 202 个裁员 vs. 113 个招聘延续
  - 状态边界验证：mHC 后状态（token 内边界）和完整持久状态（跨 token 边界）的充分性
  - 受控实验：精确端点重建在 DeepSeek-V4-Flash 上复现分支轨迹
  - 确定性重放：10 个 64-token 分支完全可重现，证明分歧非随机性
- **技术价值**：S 级（MoE 数值稳定性的重大发现，为运行时和硬件设计提供数值兼容性契约）

### 11. 虚拟宽度网络

- **原标题**：Virtual Width Networks
- **作者**：ByteDance Seed Team
- **日期**：2025-11-17
- **类型**：学术论文
- **来源**：arXiv:2511.11238
- **译文**：[works/virtual-width-networks-translation.md](../works/virtual-width-networks-translation.md)
- **原文**：https://arxiv.org/abs/2511.11238
- **核心创新**：
  - 虚拟宽度网络（VWN）：解耦嵌入宽度与骨干网络宽度，扩展表征能力而计算成本几乎不变
  - 广义超连接（GHC）：统一 Hyper-Connections 和 Frac-Connections 的轻量级连接机制
  - 对数线性缩放关系：虚拟宽度因子与损失之间的缩放定律
  - 大规模验证：3.3B MoE 模型，8× 虚拟宽度扩展，token 效率提升 2-3 倍
  - 与多 token 预测（MTP）协同：虚拟宽度与密集监督的互补增益
- **技术价值**：S 级（突破宽度-计算二次方耦合，提出模型扩展新维度，理论 + 大规模验证）

### 12. GFlowRL：将分布匹配强化学习扩展到大语言模型

- **原标题**：GFlowRL: Scaling Distribution-Matching RL to Large Language Models
- **作者**：Xiaodong Liu, Michael Xu, Jack W. Stokes, Paul Smolensky, Doug Burger, Jianfeng Gao
- **日期**：2026-07-27
- **类型**：学术论文
- **来源**：arXiv:2607.13394v1
- **译文**：[works/gflowrl-scaling-distribution-matching-llm-post-training.md](../works/gflowrl-scaling-distribution-matching-llm-post-training.md)
- **原文**：https://arxiv.org/abs/2607.13394
- **核心创新**：
  - 用批内蒙特卡洛估计替代可学习配分函数，移除辅助网络
  - 梯度范数从 10^14 降至 10^-2，恢复训练稳定性
  - 重要性采样校正 + 非对称流间隙裁剪两大稳定器
  - 14B 模型 Codeforces 2048 评分（超越 o1 +157 Elo，接近 o3-mini）
  - AdvBench/HarmBench 红队测试 SOTA（82.5%/79.5% ASR@1）
  - 首次在稠密+稀疏架构（最大 235B MoE）稳定扩展 GFlowNets
- **技术价值**：A 级（LLM 后训练核心算法突破，分布匹配 RL 工程化里程碑）

### 13. AURORA-LM：面向连续潜在扩散语言建模的自编码统一表示

- **原标题**：AURORA-LM: Autoencoding Unified Representation for Continuous-Latent Diffusion Language Modeling
- **作者**：Jiajun Liang, Yucheng Liao, Yukang Cao, Jiazhe Wei, Ken Li, Wende Tan, Jiankun Zhang, ZY Cui, Jingkang Yang, Liucheng Guo, Shiqi Yang, B. Yang, Caifeng Shan, Ziwei Liu, Chenyang Si
- **日期**：2026-08-03
- **类型**：学术论文
- **来源**：arXiv:2608.02602v1
- **译文**：[works/aurora-lm-continuous-latent-diffusion-translation.md](../works/aurora-lm-continuous-latent-diffusion-translation.md)
- **原文**：https://arxiv.org/abs/2608.02602
- **核心创新**：
  - 解耦设计：将可解码文本表示构建与生成分布建模分离
  - Query-based Encoder-Decoder：构建高容量、前缀对齐的潜在序列
  - Block-causal Diffusion Transformer：通过流匹配学习全宽度潜在分布
  - 输入瓶颈策略：仅对噪声输入路径应用低秩投影（Db=128），保留全宽度清洁潜在预测目标（D=1024）
  - Self-trajectory Consistency：对齐去噪轨迹上相邻状态的预测
  - 噪声级别校准：tan-d 调度将噪声分配调整到潜在宽度
  - 1B 参数模型超越 1.8B Cola-DLM，在昇腾 NPU 上完成所有实验
- **技术价值**：S 级（连续语言生成范式突破，解耦表示学习与分布建模的方法论创新）

### 14. MA-LoT：基于多智能体 Lean 的长链式思考推理增强形式化定理证明

- **原标题**：MA-LoT: Multi-Agent Lean-based Long Chain-of-Thought Reasoning enhances Formal Theorem Proving
- **作者**：Ruida Wang, Rui Pan, Yuxin Li, Jipeng Zhang, Yizhen Jia, Shizhe Diao, Renjie Pi, Junjie Hu, Tong Zhang
- **日期**：2025-03
- **类型**：学术论文
- **来源**：arXiv:2503.03205
- **译文**：[works/ma-lot-multi-agent-lean-long-cot-theorem-proving-translation.md](../works/ma-lot-multi-agent-lean-long-cot-theorem-proving-translation.md)
- **原文**：https://ar5iv.labs.arxiv.org/html/2503.03205
- **核心创新**：
  - 首个多智能体 Lean4 定理证明框架：Prover Agent（完整证明生成）+ Corrector Agent（错误分析与修正）
  - LoT-Transfer Learning（LoT-TL）训练流程：使形式化推理能力在 Long CoT 中涌现，无需专门标注数据
  - 三阶段训练：NL Long CoT（126K 数据）→ Lean SFT（54K 数据）→ Correction（64K 数据）
  - 系统提示控制 Long CoT 开关：训练时 WITHOUT（占位符）、推理时 WITH（激活能力）
  - MiniF2F-Test 达到 61.07% 准确率（GPT-4: 22.95%, 树搜索: 50.70%, 完整证明: 55.33%）
  - 成功证明 IMO/AIME 级别问题，消融实验验证各组件有效性
- **技术价值**：S 级（形式化验证与 Long CoT 结合的首个框架，多智能体协作新范式）

### 15. 轻量语言模型的检索增强推理

- **原标题**：Retrieval-Augmented Reasoning with Lean Language Models
- **作者**：Ryan Sze-Yin Chan, Federico Nanni, Tomas Lazauskas, Rosie Wood, Penelope Yong, Lionel Tarassenko, Mark Girolami, James Geddes, Andrew Duncan
- **日期**：2025-08-15
- **类型**：学术论文（技术报告）
- **来源**：arXiv:2508.11386
- **译文**：[works/lean-language-model-rag-reasoning-translation.md](../works/lean-language-model-rag-reasoning-translation.md)
- **原文**：https://arxiv.org/abs/2508.11386
- **核心创新**：
  - 在单个轻量模型架构（1.5B-32B）中整合推理与检索增强生成（RAG）
  - 密集检索器 + 微调 Qwen2.5-Instruct：利用 DeepSeek-R1 推理轨迹进行领域特定微调
  - 文档摘要压缩：减少 85% 文档长度，平均上下文从 74,641 tokens 降至 7,544 tokens
  - NHS 医疗知识库案例：990 条目、1000 评估样本、2000 训练样本
  - 合成数据生成 + 推理轨迹蒸馏 + 预算强制（budget-forcing）测试时计算控制
  - 32B 模型病症识别准确率 56%，接近前沿模型（GPT-4o/o3-mini/DeepSeek-R1）
  - 1.5B 模型病症识别 53%，超越 32B 非推理基线（54%）
  - 完整开源实现 + 3700 GPU 小时计算资源详情（Azure/Baskerville/Isambard-AI）
- **技术价值**：A 级（轻量模型 RAG+推理整合工程化方案，隐私保护场景实用突破）

### 16. LLaDA MoE v2：扩展混合专家扩散语言模型

- **原标题**：LLaDA MoE v2: Scaling Mixture-of-Experts Diffusion Language Models
- **作者**：Fengqi Zhu, Shaoxuan Xu, Jingyang Ou, Zebin You, Yipeng Xing, Huabin Liu, Xiaolu Zhang, Jun Zhou, Zhenzhong Lan, Yankai Lin, Wayne Xin Zhao, Jianguo Li, Chongxuan Li, Ji-Rong Wen（人大高瓴 AI 学院、蚂蚁集团）
- **日期**：2026-08-04
- **类型**：学术论文
- **来源**：arXiv:2608.03457
- **译文**：[works/llada-moe-v2-scaling-diffusion-language-models-translation.md](../works/llada-moe-v2-scaling-diffusion-language-models-translation.md)
- **原文**：https://arxiv.org/abs/2608.03457
- **核心创新**：
  - 首次系统表征 MoE 扩散语言模型（dLLMs）的缩放行为，识别与 AR 模型的量化差异
  - 优化缩放：最优 batch size 增长指数 0.3481（比 AR 更陡），学习率衰减指数 -0.2447（比 AR 更快）
  - 计算分配：IsoFLOP 分析揭示略偏数据侧的配置（M*∝C^0.475, D*∝C^0.525）
  - MoE 架构缩放：更大规模偏好更低激活比例，适度专家粒度（G=8–16）稳健，共享专家比例（S=33.3%）跨规模稳定
  - 大规模验证：30B-A3B 模型在 23.5T tokens（Qwen3 的 65%）上训练，在知识/推理/编码基准上接近 Qwen3
  - 仅经 SFT 在 8 个推理/编码任务中的 7 个上超越 SDAR Chat，无需 RL 阶段
  - 受控实验：10^17–10^20 FLOPs 多档位扫描，三维架构扫描（激活比例/专家粒度/共享专家比例）
- **技术价值**：S 级（首次系统化 MoE dLLM 缩放定律，填补该领域空白，理论+大规模验证完整）

### 17. 全带宽 Transformer

- **原标题**：Full-bandwidth transformer
- **作者**：Xi Wang, Ziyang Cai, Zheng Zhan, Harry Dong, Ying Fan, Gustavo de Rosa, Tim Pearce, John Langford（Johns Hopkins University, Princeton University, Microsoft）
- **日期**：2026-08-09
- **类型**：学术论文
- **来源**：arXiv:2608.08888
- **译文**：[works/arxiv-2608-08888-translation.md](../works/arxiv-2608-08888-translation.md)
- **原文**：https://arxiv.org/abs/2608.08888
- **核心创新**：
  - 识别自回归 Transformer 的"窄垂直通道"限制：步间仅传递采样 token（log₂|V| bits），顶层隐藏状态（D 维）被丢弃
  - 潜在反馈解码：通过门控线性单元（GLU）将前一步顶层隐藏状态与当前 token 嵌入融合，拓宽反馈通道至完整 D 维
  - 时间并行性训练：多遍前向传播（temporal parallelism）解决递归结构的并行训练难题，保留教师强制效率
  - 渐进调度 + 收缩映射：晚期引入反馈（75% 单遍 + 22% 双遍 + 3% 三遍），3% 三遍批次使反馈映射成为收缩映射，在 1000 遍外推时保持稳定
  - 1B 参数模型在 400B tokens 上训练，数据效率提升 1.5×-5×（匹配使用更多数据的标准 Transformer）
  - 推理开销可忽略（< 1% per token），与 vLLM 等现有基础设施兼容
  - 基础模型生成更短推理轨迹且准确率相当或更好（GSM8K、Math500、HumanEval、MBPP）
  - 改进通过指令微调延续，融合预填充（Fused）改善非生成任务性能
- **技术价值**：S 级（Transformer 架构核心创新，首次系统解决步间反馈带宽问题，理论+训练+验证完整）

### 18. Transformer 是贝叶斯网络

- **原标题**：Transformers are Bayesian Networks
- **作者**：Greg Coppola
- **日期**：2026-03-17
- **类型**：学术论文
- **来源**：arXiv:2603.17063
- **译文**：[works/arxiv-2603-17063-translation.md](../works/arxiv-2603-17063-translation.md)
- **原文**：https://arxiv.org/abs/2603.17063
- **核心创新**：
  - 通过 Lean 形式化验证证明：任何权重的 sigmoid transformer 都在其隐式因子图上实现加权循环信念传播（loopy BP）
  - 构造性证明：显式权重矩阵可在任何声明的因子图上实现精确信念传播，树结构知识库上零幻觉
  - 唯一性定理：产生精确贝叶斯后验的 sigmoid transformer 必然具有 BP 权重，无其他路径
  - 识别 AND/OR 布尔结构：注意力=AND（合取）、FFN=OR（析取），严格交替即 Pearl 的 gather/update 算法
  - 有限概念空间定理：证明可验证推理需要有限验证器，幻觉是无落地概念空间的结构性后果
  - 所有定理在 Lean 4 中形式化验证 + 实验确认（后验概率匹配到三位小数）
- **技术价值**：S 级（Transformer 理论基础重大突破，形式化证明 + 实验双重验证，解答"为什么有效"的根本问题）

### 19. 超循环 Transformer

- **原标题**：Hyperloop Transformers
- **作者**：Abbas Zeitoun, Lucas Torroba-Hennigen, Yoon Kim
- **日期**：2026-04-23
- **类型**：学术论文
- **来源**：arXiv:2604.21254
- **译文**：[works/arxiv-2604-21254-translation.md](../works/arxiv-2604-21254-translation.md)
- **原文**：https://arxiv.org/abs/2604.21254
- **核心创新**：
  - 将循环 Transformer 与超连接结合，在循环级别（而非层级别）应用超连接，实现 50% 参数减少的同时保持性能
  - 三块架构设计：起始块 → 中间块（循环 3 次）→ 结束块，仅中间块参数共享，起始和结束块保持独立
  - 简化的超连接实现：用对角转移矩阵替代 Sinkhorn 归一化的双随机矩阵，降低计算复杂度
  - 循环位置嵌入：为每次循环迭代添加位置信息，增强模型表达能力
  - 在 240M、1B、2B 三个规模上验证，循环版本使用约 50% 参数即可达到深度匹配 Transformer 的性能
  - INT4 量化后性能保持良好，训练吞吐量仅轻微下降（750K vs 786K tokens/s）
  - 6 组消融实验覆盖循环次数、并行流数量、超连接数量、转移矩阵参数化等关键设计选择
- **技术价值**：A 级（参数高效架构创新，实验严谨全面，适用边缘部署场景，工程实用价值高）

### 20. 可变宽度 Transformer

- **原标题**：Variable-Width Transformers
- **作者**：Zhaofeng Wu, Oliver Sieberling, Shawn Tan, Rameswar Panda, Yury Polyanskiy, Yoon Kim
- **日期**：2026-06-16
- **类型**：学术论文
- **来源**：arXiv:2606.18246
- **译文**：[works/arxiv-2606-18246-translation.md](../works/arxiv-2606-18246-translation.md)
- **原文**：https://arxiv.org/abs/2606.18246
- **核心创新**：
  - 提出 ><former（蝴蝶结形 Transformer）架构，打破传统 Transformer 所有层宽度恒定的假设
  - ×形宽度分配：早期和晚期层较宽，中间层较窄，通过瓶颈结构实现非均匀容量分配
  - 无参数残差调整机制：固定全局残差维度，各层读写残差流的特定切片，未使用维度通过复制前向传递
  - 数学证明参数匹配时必然减少平均层宽度和注意力 FLOPs
  - 在 200M-2B 稠密模型和 3B MoE 模型上验证，困惑度提升约 3%，FLOPs 减少 22%，KV 缓存减少 15%
  - 深入分析表明 ><former 缓解中间层表示坍缩，更均匀地利用 MLP 激活维度和表示空间
  - 瓶颈超参数跨规模迁移：ℓ* = 0.75L，d_ℓ* = 0.3d
- **技术价值**：A 级（架构设计新范式，理论证明与实验验证结合紧密，为非均匀容量分配提供系统化研究）

### 21. SlimQwen：大规模 MoE 模型预训练中的剪枝与蒸馏探索

- **原标题**：SlimQwen: Exploring the Pruning and Distillation in Large MoE Model Pre-training
- **作者**：Shengkun Tang, Zekun Wang, Bo Zheng, Liangyu Wang, Rui Men, Siqi Zhang, Xiulong Yuan, Zihan Qiu, Zhiqiang Shen, Dayiheng Liu
- **日期**：2026-05-09（v1）、2026-05-18（v2）
- **类型**：学术论文
- **来源**：arXiv:2605.08738
- **译文**：[works/arxiv-2605-08738-translation.md](../works/arxiv-2605-08738-translation.md)
- **原文**：https://arxiv.org/abs/2605.08738
- **核心创新**：
  - 系统性研究大规模预训练中的 MoE 压缩，覆盖深度、宽度、专家三个维度
  - 证明剪枝初始化在相同训练预算下始终优于从零训练（平均提升 11.79 分）
  - 部分保留专家合并策略：保留一半目标专家不变，合并另一半，防止表示同质化
  - 多 token 预测（MTP）蒸馏：扩展蒸馏目标到多个未来 token，提升主干训练质量和推测解码效率
  - 渐进式剪枝调度：深度优先/宽度优先/联合策略均优于一次性压缩，提供更平滑的优化轨迹
  - 实证压缩 Qwen3-Next-80A3B 至 23A2B（4× 压缩），400B token 持续预训练后保持竞争力性能
  - NTP KD + LM 损失混合优于纯 KD，特别在知识密集型任务（MMLU 从 74.16→74.93）
  - MTP KD 使推测解码接受率提升显著（acc_4 从 4.09%→8.24%）
- **技术价值**：S 级（MoE 预训练规模压缩的首个系统性研究，方法创新+大规模实验验证，填补该领域研究空白，对工业界有重要参考价值）

### 22. 超越 RLHF：对齐的统一理论框架

- **原标题**：Beyond RLHF: A Unified Theoretical Framework of Alignment
- **作者**：Jihun Yun, Juno Kim, Jongho Park, Junhyuck Kim, Jongha Jon Ryu, Jaewoong Cho, Kwang-Sung Jun
- **日期**：2025-06-02（v1）、2026-05-18（v2）
- **类型**：学术论文
- **来源**：arXiv:2506.01523
- **译文**：[works/arxiv-2506-01523-translation.md](../works/arxiv-2506-01523-translation.md)
- **原文**：https://arxiv.org/abs/2506.01523
- **核心创新**：
  - 提出对齐的统一理论框架，将对齐重新定义为从配对偏好中进行**分布学习**而非奖励最大化
  - 基于 Bradley-Terry 模型，假设偏好直接依赖于目标语言模型 π*：ℙ(a≻b|x) = π*(a|x)^γ / (π*(a|x)^γ + π*(b|x)^γ)
  - 推导出三种有原则的对齐目标函数：
    1. **PMLE**（偏好最大似然估计）：类似 DPO，但有显式 KL 正则化，避免退化
    2. **偏好蒸馏**：类似 REBEL，但从 Bradley-Terry 模型明确推导，使用期望偏好而非平方损失
    3. **反向 KL**（RKL）：RLHF 的修正版本，带额外熵项，γ→0 时退化为 RLHF
  - 证明三种方法均享有强非渐近 O(1/n) 收敛保证（首个从配对反馈学习分布的此类保证）
  - 理论解释经验发现：RKL（类 RLHF）比 PMLE（类 DPO）有更优保证，依赖 C*ℛ 而非 C*Π
  - 识别 RLHF 的渐近困境：固定 β 导致欠拟合，β→0 导致退化；RKL 避免此问题
  - 实验验证：TL;DR 摘要任务胜率优于基线，通用对话生成更受偏好的响应
- **技术价值**：S 级（为 RLHF 提供严格理论正当性，统一框架允许不同方法理论比较，首次从理论上确认 RLHF 优于 DPO 的经验发现，填补对齐领域理论基础空白）

### 23. VecInfer：通过离群值抑制向量量化实现高效低比特 KV 缓存的 LLM 推理

- **原标题**：VecInfer: Efficient LLM Inference with Low-Bit KV Cache via Outlier-Suppressed Vector Quantization
- **作者**：Dingyu Yao, Chenxu Yang, Zhengyang Tong, Zheng Lin, Wei Liu, Jian Luan, Weiping Wang
- **日期**：2026-07（ACL 2026）
- **类型**：学术论文
- **来源**：ACL 2026 (Volume 1: Long Papers), pages 31527–31543
- **译文**：[works/acl-2026-1454-translation.md](../works/acl-2026-1454-translation.md)
- **原文**：https://aclanthology.org/2026.acl-long.1454/
- **代码**：https://github.com/ydyhello/VecInfer
- **核心创新**：
  - 双重变换抑制离群值：平滑变换 + 哈达玛变换，降低键缓存量化难度
  - SVD 分析证明变换有效性：减小通道级方差，产生无离群值的均匀分布
  - 融合 CUDA 内核：反量化-计算融合，细粒度分块 + 异步流水线，最小化内存访问
  - 2-bit 量化达 FP16 精度，Llama-3.1-8B (196k) 上实现 2.7× 自注意力加速、8.3× 端到端延迟降低
  - LongBench 和 MATH 任务验证，1.25/1.5/2/3/4-bit 全面优于 KIVI/ZipCache/CQ/MILLION
  - 任务无关码本：双重变换后的均匀分布使码本全面覆盖数据空间
- **技术价值**：S 级（KV 缓存向量量化的重大突破，解决超低比特量化的核心难题，系统实现完整且开源，填补仓库 KV 缓存量化方向空白）

### 24. ZeroLock：基于模块化更新解耦的并发内存高效 LLM 训练

- **原标题**：ZeroLock: Concurrent Memory-Efficient LLM Training via Modular Update Decoupling
- **作者**：Wentao Dai, Xuanran Li, Yuxiang Zhang, Ming Tang, Chao Huang
- **日期**：2026-08-08
- **类型**：学术论文
- **来源**：arXiv:2608.07974
- **译文**：[works/arxiv-2608-07974-translation.md](../works/arxiv-2608-07974-translation.md)
- **原文**：https://arxiv.org/abs/2608.07974
- **代码**：https://anonymous.4open.science/r/unlock_trainer-105B
- **核心创新**：
  - ZeroLock 算法：通过局部目标构建打破 BP 更新锁定，模块化解耦实现并发更新
  - 首个通用理论框架：Bregman 几何下的收敛性分析，证明收敛率 Õ(1/√T)，与 BP 仅差多重对数因子
  - 系统实现：多 GPU 服务器 + Android 原型，早转发与故障恢复技术
  - 性能提升：相比 BP 基线，内存减少 26.5%，吞吐量提高 4.9%
  - 边缘部署：TinyLlama Android 微调峰值 PSS < 4000 MiB，首个移动端 BP-free 训练原型
  - 理论贡献：建立局部-全局目标映射，为解耦更新的收敛性分析提供系统方法
- **技术价值**：S 级（边缘设备 LLM 微调完整解决方案，填补 BP-free 训练和移动端部署空白，算法-理论-系统三位一体）

### 25. Intern-S2-Preview：科学智能体基础模型

- **原标题**：Intern-S2-Preview: Scientific Agentic Foundation Model
- **作者**：Intern-S2-Preview Team, Shanghai AI Laboratory
- **日期**：2026-08
- **类型**：技术报告
- **来源**：arXiv:2608.13505
- **译文**：[works/arxiv-2608-13505-translation.md](../works/arxiv-2608-13505-translation.md)
- **原文**：https://arxiv.org/abs/2608.13505
- **核心创新**：
  - Memory Decoder：参数化记忆解码器，冻结 397B 主干 + 可插拔领域记忆，实现模块化专精
  - 时间序列模块升级：支持 30 万时间步，5-6× 推理加速，扩展到数值预测（MHz 级雷达信号）
  - 可扩展 RL：部分 rollout + 离策略校正、自适应长度正则化、在线推测解码（2× 加速）、GEPO（群组级熵控制）
  - 智能体 RL 框架：harness × task 抽象，统一黑白盒智能体，21 万+编程/终端任务 + 自演化任务合成
  - 预训练技术：视觉预训练（VP）、交错 PDF 数据构建（视觉增益过滤）、大规模图像检索
  - 系统工程：XTuner + LMDeploy 共置、TITO（token 级输入输出）、PrefixTree 轨迹存储、R3 路由重放
- **技术价值**：S 级（首个系统性整合科学多模态理解、长时域智能体、可扩展 RL 的工作，工程实践深度极高，填补智能体 RL 工程实践空白）

### 26. LLM 预预训练的不稳定性：并非总是有效——多语言调查研究

- **原标题**：Instability of LLM Pre-Pretraining: It Doesn't Always Help. An Investigation on Multiple Languages
- **作者**：Sofiia Riazhskykh, Nam Luu, Ondřej Bojar（查理大学）
- **日期**：2026-08-09
- **类型**：学术论文
- **来源**：arXiv:2608.08800
- **译文**：[works/arxiv-2608-08800-translation.md](../works/arxiv-2608-08800-translation.md)
- **原文**：https://arxiv.org/abs/2608.08800
- **核心创新**：
  - 系统验证预预训练（pre-pretraining）的有效性：在人工语言（Dyck 语言）上预训练后再进行自然语言训练
  - 多语言、多设置实验：覆盖 6 种语言（英语、阿尔巴尼亚语、捷克语、丹麦语、荷兰语、芬兰语）、3 种模型规模（154M-481M）、2 种分词器
  - 揭示方法不稳定性：同一设置下不同随机种子导致显著差异，增益高度依赖实验配置
  - 确认部分有效性：154M+Llama 分词器在 128-Dyck 上预训练表现出稳定增益趋势
  - 语言学分析：评估标记效率增益与语言特征（形态丰富度、句法树深度、交叉依赖）的相关性
  - 方法论贡献：强调多次训练运行的重要性，避免社区采纳不稳定的优化方法
- **技术价值**：A 级（对热门预训练优化方法的批判性验证，强调实验鲁棒性，具有重要方法论意义）

### 27. 多智能体 AI 工作流中的 Token 优化与上下文窗口管理

- **原标题**：Token Optimization and Context Window Management in Multi-Agent AI Workflows
- **作者**：Dvir Shamay
- **日期**：2026-08-17
- **类型**：学术论文（独立研究）
- **来源**：arXiv:2608.17188
- **译文**：[works/arxiv-2608-17188-translation.md](../works/arxiv-2608-17188-translation.md)
- **原文**：https://arxiv.org/abs/2608.17188
- **核心创新**：
  - 六种 token 优化模式：上下文分层、一次抓取/本地处理、模式约束提示、token 感知降级链、语义缓存、智能体间通信压缩
  - 生产环境实测：冷启动延迟从 3.5-10.5 分钟降至 61-116 秒，token 使用量减少 60-70%
  - 反直觉发现：相关性对比上下文（relevance-contrast context）——混入同领域低相关性内容提高模型对目标项的相关性判断准确率
  - 对照实验验证：2,420 次试验跨 11 个模型配置，50:50 信噪比条件下准确率提高 +0.077（Cohen's d = 0.49）
  - 将上下文窗口管理提升为工程学科：六大核心技能（剪枝、信息密度、内存卸载、并行发现、污染检测、校准）
  - Fusion-of-N 研究：简单的集合并集优于学习型融合，提供面向召回的提取部署规则
- **技术价值**：S 级（多智能体工作流优化重大突破，系统化方法论 + 严格实验验证 + 工程实践价值）

### 28. MoNe：面向高效长上下文推理的模块化神经记忆

- **原标题**：MoNe: Modular Neural Memory for Efficient Long Context Inference
- **作者**：Wonguk Cho, Kyubyung Chae, Tribhuvanesh Orekondy, Sunghyun Park, Hyoungwoo Park, Jeongho Kim, Arash Behboodi, Kyuwoong Hwang, Sungrack Yun（高通AI研究院）
- **日期**：2026-08-18
- **类型**：学术论文
- **来源**：arXiv:2608.17616
- **译文**：[works/arxiv-2608-17616-translation.md](../works/arxiv-2608-17616-translation.md)
- **原文**：https://arxiv.org/abs/2608.17616
- **核心创新**：
  - 模块化神经记忆架构：可插拔至任何冻结预训练 Transformer，无需重训练骨干模型，仅 6.4% 参数开销
  - 测试时学习 + 层局部梯度更新：快权重神经记忆网络通过关联记忆损失在线更新，无需跨层反向传播
  - 两阶段解耦设计：O(N) 预处理顺序处理上下文段 + O(1) 查询仅注意记忆 token，突破传统 O(N²) 注意力瓶颈
  - 段局部 RoPE 编码：位置索引始终在 [0,T) 范围内，实现 32 倍外推泛化（4K 训练 → 128K 推理）无需位置插值
  - 恒定显存推理：峰值 GPU 显存不随上下文长度增长，128K token 时相比 ICL 减少约 80% 计算和显存
  - RULER 基准测试：S-NIAH/MK-NIAH/高频词提取任务近乎完美性能（0.94-1.00），而 ICL 在超出原生窗口后崩溃至 0.00-0.28
- **技术价值**：A 级（长上下文推理优化重大突破，模块化设计 + 测试时学习范式创新，工程实用性强）

### 29. Data-DPO：用于大模型后训练数据选择的直接偏好优化

- **原标题**：Data-DPO: Direct Preference Optimization for Target Model Data Selection in LLM Post-Training
- **作者**：Peng Sun, Yi Yang, Antong Zhang, Chunxiao Li, Yanbo Wang, Dianbo Liu, Xin Chen, Kai Yu, Lu Chen, Tianfan Fu
- **日期**：2026-08-05
- **类型**：学术论文
- **来源**：arXiv:2608.16926
- **译文**：[works/arxiv-2608-16926-translation.md](../works/arxiv-2608-16926-translation.md)
- **原文**：https://arxiv.org/abs/2608.16926
- **核心创新**：
  - 面向目标模型的数据选择新范式：将数据价值从静态属性转变为与目标模型能力分布兼容的动态属性
  - 激活探测与偏好构建：通过单步训练反馈观察目标模型的局部训练反馈，将激活差异转化为成对数据偏好
  - 轻量级奖励模型：训练目标模型感知的奖励模型学习数据偏好，结合偏好、质量和多样性三维信号
  - 序贯选择策略：贪心地逐步构建最终训练子集，平衡目标模型偏好、外部质量评分和边际多样性
  - 稳定超越全量训练：Vision-Flan 数据集上实现 100.76%-102.70% 相对性能，LLaVA-CoT 上达到 102.73%-103.93%
  - 跨模型鲁棒性验证：在不同目标模型、质量评分源和嵌入源上均保持稳定性能
- **技术价值**：S 级（SFT 数据选择方法论创新，将 DPO 迁移到数据选择领域，实验充分且性能稳定）

### 30. 基于图结构在线难度估计的高效 RLVR 调度

- **原标题**：Efficient RLVR Scheduling via Graph-Structured Online Difficulty Estimation
- **作者**：Zhizhao Liu, Zhiliang Tian, Xi Wang, Zhihua Wen, Yihang Xiong, Zhiquan Lai, Dongsheng Li
- **日期**：2026-08-18
- **类型**：学术论文
- **来源**：arXiv:2608.17941
- **译文**：[works/arxiv-2608-17941-translation.md](../works/arxiv-2608-17941-translation.md)
- **原文**：https://arxiv.org/abs/2608.17941
- **核心创新**：
  - 首次将 RLVR 动态难度估计表述为图结构化潜在变量推断问题
  - 难度感知样本图：基于语义和推理相似性构建稀疏图（k-NN + 互为邻居过滤）
  - 图结构化潜在模型：Potts 先验鼓励相邻样本共享潜在状态，Beta-二项模型聚合 rollout 反馈
  - 在线平均场变分推断：坐标上升更新潜在状态分配与状态级成功概率，持续跟踪策略演化下的动态难度
  - 即插即用组件：可集成到样本选择（PCL、GRESO）和 rollout 分配（GVM）调度器
  - 冷启动友好：通过图传播利用相似样本历史反馈，缓解观测稀疏性
  - 实验验证：多模型（Qwen-2.5-Math-1.5B、Llama-3.2-1B）多数据集（MATH500、AIME24/25、OlympiadBench）性能提升，低成本（~0.12h vs 45h 专用探测）
- **技术价值**：A 级（RLVR 训练调度优化重大突破，方法论完整且具备工程实用性）

### 31. Abra：扩散图像训练的缩放

- **原标题**：Abra: Scaling Diffusion Image Training
- **作者**：Kyle Chickering, Wei-An Lin, Swayam Bhanded, Dan Saunders, Akshat Tripathi, Jiaming Song, Shyamal Buch, Xinchen Yan（Luma AI）
- **日期**：2026-08-18
- **类型**：学术论文
- **来源**：arXiv:2608.17286
- **译文**：[works/arxiv-2608-17286-translation.md](../works/arxiv-2608-17286-translation.md)
- **原文**：https://arxiv.org/abs/2608.17286
- **核心创新**：
  - 首次系统研究文生图扩散模型计算最优缩放定律：ABRA 模型家族（60M-2B 参数），训练跨越 10^19-10^22 FLOPs
  - 200 TPP 规则：扩散模型计算最优点在每参数 200 个图像 token，是 LLM Chinchilla 规则（20 TPP）的 10 倍
  - 过训练稳健性：扩散模型 2× 过训练损失惩罚 < 0.5%，远优于 LLM；实践规则：倾向更多数据而非更大模型
  - 可预测缩放：训练损失、FID/KID/CLIPScore 等生成指标、表示质量（线性探测）均遵循幂律
  - 缩放坍缩验证：首次证明扩散模型展现 scaling collapse 现象，训练曲线重缩放后坍缩到普适形式
  - 分辨率效应：更高分辨率需要更多图像 token 达到计算最优（256px: 165 TPP → 768px: 247 TPP）
  - µP 应用：使用最大更新参数化实现超参数跨模型迁移，零样本迁移学习率 4×10^(-4)
- **技术价值**：S 级（视觉生成缩放定律重大突破，填补扩散模型计算最优研究空白，200 TPP 规则具有重要实践指导价值）

### 32. Agentic ESOpt：以最小GPU内存需求微调长视距LLM智能体

- **原标题**：Agentic ESOpt: Fine-Tuning Long-Horizon LLM Agents with Minimal GPU Memory Requirements
- **作者**：Zhi Zheng, Rongsheng Chen, Yunpeng Ba, Zhenkun Wang, Yee Whye Teh, Wee Sun Lee
- **机构**：新加坡国立大学（NUS）
- **日期**：2026-08-18
- **类型**：学术论文
- **来源**：arXiv:2608.17310
- **译文**：[works/arxiv-2608-17310-translation.md](../works/arxiv-2608-17310-translation.md)
- **原文**：https://arxiv.org/abs/2608.17310
- **核心创新**：
  - 提出基于进化策略（ES）的长视距LLM智能体微调方法，解决RL的GPU内存瓶颈和信用分配难题
  - 三大核心优势：1) 仅需推理级GPU内存实现全参数优化；2) 黑盒反馈接口易与提示空间优化组合；3) 轨迹级参数归因提供更好的长视距可扩展性
  - 余弦衰减调度机制：扰动尺度σ动态调整，训练时保留非零终止值实现温和正则化，测试时衰减至0实现精细适应
  - 参数-提示协同进化框架：支持在线参数适应与技能空间优化、测试时搜索的组合
  - 数独任务（15轮）：比最强GRPO基线提升+12.5%，验证长视距优势随视距增长而扩大
  - ReAct工具使用：Math和DocVQA任务平均比基础模型提升13.7%，比Agentic GRPO提升8.3%
  - WebArena-Lite：27B模型全参数优化将无技能基线从29.47%提升至36.16%，结合Trace2Skill进一步提升至36.36%
  - 测试时自动启发式设计：在线提示-参数协同进化，在36个设置中的28个超越匹配基线
  - 种群敏感性研究：更强骨干模型（9B）对小种群敏感性低于较弱模型（4B）
- **技术价值**：S 级（长视距智能体微调重大突破，ES vs RL系统对比，理论+实验完整，27B全参数微调工程价值高）

### 33. ArmorOCR: 通过观察迁移自蒸馏实现基础化对抗性视觉感知

- **原标题**：ArmorOCR: Grounded Adversarial Visual Perception via Observation-Transferred Self-Distillation
- **作者**：Linhan Cao, Siyuan Li, Jun Lan, Liangbo He, Guannan Li, Xiaolei Huang, Jun Jia, Shuheng Zhou, Huijia Zhu, Weiqiang Wang, Wei Sun
- **日期**：2026-08-20
- **类型**：学术论文
- **来源**：arXiv:2608.20122
- **译文**：[works/armorocr-translation.md](../works/armorocr-translation.md)
- **原文**：https://arxiv.org/abs/2608.20122
- **代码**：https://github.com/ant-research/ArmorOCR
- **核心创新**：
  - AdvSpot 基准：首个区域定位的对抗性OCR评测基准，390张图像，5大类13种细粒度对抗性OCR类型（成像退化、空间操纵、字形变体、视觉编码、上下文融合）
  - ArmorOCR 框架：两阶段训练（观察迁移自蒸馏OTSD + 群相对策略优化GRPO），内化转换视图揭示的感知能力
  - 阶段1-OTSD：学生模型从特权转换观察中获取对抗性OCR感知，响应区域感知token加权，置信门控JSD选择性迁移
  - 阶段2-GRPO：任务条件化奖励（定位、识别、检测、视觉问答）联合优化基础化OCR能力
  - 系统的对抗性OCR分类法：基于失败机制组织，区域级标注（边界框、转录、类别标签、VQA对）
  - AdvSpot性能：平均准确率55.7%，平均IoU 63.3%，在13种细粒度类型上全面超越基线模型
  - 跨基准验证：AdvOCR平均56.0%（+1% vs VACoT），SmuggleBench平均17.1%（+0.7% vs SmugggleCoT）
  - 保持通用OCR能力：OCRBench上与基线模型性能相当（74.0% vs 74.5%）
- **技术价值**：S 级（首个区域定位对抗性OCR基准，观察迁移自蒸馏方法论创新，系统化分类法与实验验证）

### 34. AI 推理的经济学：何时「思考」反而拖累性能

- **原标题**：The Economics of AI Reasoning
- **作者**：Sherif Cherfa
- **日期**：2026 年初（推测）
- **类型**：技术分析文章
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-economics-ai-reasoning-translation.md](../works/cerebras-economics-ai-reasoning-translation.md)
- **原文**：https://www.cerebras.ai/blog/the-economics-of-ai-reasoning
- **核心观点**：
  - 推理能力的成本-收益分析：10-20% 准确率提升 vs 6 倍 token 消耗、7-11 倍延迟
  - 三种推理类型：交错思考（interleaved）、自适应推理（adaptive）、可配置推理（configurable）
  - 实际使用分析：作者 1000+ 会话统计显示约 50% 的任务无需推理
  - 推理的价值场景：复杂单次挑战、数学逻辑、基准测试冲刺
  - 性能数据：Qwen3.6-27B 生成的 token 中 87.5% 用于推理
  - 经济性建议：关闭推理可节省 85% 成本、获得 7 倍速度提升
  - 核心建议：将推理视为可选的速度/成本控制开关，而非默认开启
- **技术价值**：A 级（独特的经济学视角，数据支撑的实用决策指南）
- **注意**：作者来自 Cerebras（高性能 AI 硬件厂商），快速推理是其产品优势，观点可能受立场影响

### 35. Cerebras 如何构建企业知识库

- **原标题**：How Cerebras Built Its Enterprise Knowledge Base
- **作者**：Isaac Tai, Daniel Kim, Mike Gao
- **日期**：2026
- **类型**：工程实践案例
- **来源**：Cerebras 官方技术博客
- **译文**：[works/cerebras-kb-build-translation.md](../works/cerebras-kb-build-translation.md)
- **原文**：https://www.cerebras.ai/blog/how-we-built-our-knowledge-base
- **核心创新**：
  - 统一嵌入表架构：所有数据源（Slack/代码/文档/数据库）汇入单一 Postgres 表
  - 混合检索策略：全文搜索 + 向量检索 + IDF + 时间衰减，四种技术互补
  - Slack 讨论串提炼：LLM 提取结构化字段（问题/摘要/解决方案/代码引用）
  - 消息突发聚合（bursting）：同一作者连续消息独立嵌入，IDF ≥ 4.0 阈值过滤
  - 倒数排名融合（RRF）：`1/(60+rank)` 公式，平滑常数 60 使共识优于单票
  - CocoIndex 代码检索：语言感知分割 + 增量更新，同步状态与嵌入共存 Postgres
  - MCP 工具暴露：检索原语作为直接工具，而非封装端点，客户端自主编排
  - 规划器 → 执行器 → 综合器：LLM 选工具 → 并行扇出 → 证据融合 → 最终答案
  - 项目作用域搜索：轻量级数据源引用（不复制），用户默认项目自动限定范围
- **技术价值**：A 级（完整的企业级 RAG 系统工程实践，15,000 次/天生产验证）

### 36. 分离式推理：专用硬件如何重塑 AI 推理架构

- **原标题**：Disaggregated Inference
- **作者**：Sarah Chieng
- **日期**：2026
- **类型**：技术博客
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-disaggregated-inference-translation.md](../works/cerebras-disaggregated-inference-translation.md)
- **原文**：https://www.cerebras.ai/blog/disaggregated-inference
- **核心创新**：
  - 分离式推理架构：将 LLM 推理的 prefill（预填充）和 decode（解码）阶段分离到不同硬件
  - 异构分离：prefill 使用计算优化型硬件，decode 使用内存带宽优化型硬件
  - AWS + Cerebras 合作案例：AWS Trainium（prefill）+ Cerebras CS-3/WSE-3（decode）
  - Cerebras WSE-3：世界最大芯片，4 万亿晶体管，90 万 AI 核心，44GB 片上 SRAM，21 PB/s 内存带宽
  - 性能突破：5× token 吞吐量提升，4.5× P95 延迟改善，1000-2000× 内存带宽优势（vs NVIDIA B200）
  - 消除预填充停顿：彻底解决尾部延迟问题，智能体响应从 30 秒降至 3 秒
  - 行业趋势：AWS、NVIDIA（收购 Groq）、Oracle、Azure 等主要厂商都在转向分离式架构
- **技术价值**：A 级（推理系统架构重大创新，异构硬件优化，云规模工程实践）

### 37. Sentence Transformers 中的多向量（晚期交互）嵌入模型

- **原标题**：Multi-Vector (Late Interaction) Embedding Models with Sentence Transformers
- **作者**：Hugging Face
- **日期**：2026-08-18
- **类型**：技术教程
- **来源**：Hugging Face 官方博客
- **译文**：[works/multi-vector-encoder-translation.md](../works/multi-vector-encoder-translation.md)
- **原文**：https://huggingface.co/blog/multi-vector-encoder
- **核心创新**：
  - Sentence Transformers v6.0 引入 MultiVectorEncoder，支持 ColBERT 风格的晚期交互检索
  - Token 级匹配：为每个 token 保留一个向量，避免单向量模型的信息压缩损失
  - MaxSim 算子：查询 token 与文档 token 的细粒度交互，软对齐机制
  - 多模态统一：同一 API 支持文本、图像、音频、视频检索
  - 4 种向量数据库索引方案：fast-plaid（PLAID 索引）、Qdrant、Weaviate、Vespa
  - Token Pooling 压缩技术：2-5× 索引压缩，性能损失 <1%
  - 推理优化：Flash Attention fp16（2.44× 吞吐量）、OpenVINO int8
  - 视觉文档检索：ColPali 模型直接匹配页面图像，无需 OCR
  - 80+ 个支持的模型列表，30+ 个完整代码示例
  - NanoBEIR 评估：LateOn vs DenseOn 对比验证（0.6868 vs 0.6764）
- **技术价值**：A 级（晚期交互检索系统性介绍，完整实践指南，多模态统一框架）

### 38. 通过 LFM2.5-DSpark 实现高达 3.2 倍的推理加速

- **原标题**：Up to 3.2x Faster Inference with LFM2.5-DSpark
- **作者**：Liquid AI 团队
- **日期**：2026-08-20
- **类型**：技术博客
- **来源**：Hugging Face Blog
- **译文**：[works/liquid-ai-lfm25-dspark-translation.md](../works/liquid-ai-lfm25-dspark-translation.md)
- **原文**：https://huggingface.co/blog/LiquidAI/lfm25-dspark
- **核心创新**：
  - DSpark 推测解码：轻量级草稿模型（约 300M 参数）+ 目标模型批量验证
  - 三组件架构：DFlash 风格并行骨干网络 + 马尔可夫链序列化头部 + 置信度调度验证器
  - 性能提升：GPU 上最高 3.18× 吞吐量，边缘设备最高 2.87× 吞吐量
  - 函数调用优化：LFM2.5-2.6B 延迟降低 57%
  - 首日框架支持：llama.cpp（边缘设备 Metal 后端）+ SGLang（GPU 服务器）
  - 质量保证：贪婪解码输出与基线完全相同
  - 完整基准：3 个模型 × 2 个平台 × 5 个数据集（MATH500、HumanEval、MBPP、GSM8K、MT-Bench）
  - 开源集成：llama.cpp PR#27383、SGLang PR#31041
- **技术价值**：A 级（推测解码前沿技术，完整工程落地方案，从数据中心到边缘设备）

### 39. 通过 NVIDIA DSX MaxLPS 最大化 AI 工厂每瓦性能

- **原标题**：Maximizing AI Factory Performance per Watt with NVIDIA DSX MaxLPS
- **作者**：Sarah McKenney, Harry Petty
- **日期**：2026-08-21
- **类型**：技术博客
- **来源**：NVIDIA Technical Blog
- **译文**：[works/nvidia-dsx-maxlps-translation.md](../works/nvidia-dsx-maxlps-translation.md)
- **原文**：https://developer.nvidia.com/blog/maximizing-ai-factory-performance-per-watt-with-nvidia-dsx-maxlps/
- **核心创新**：
  - MaxLPS 三层优化：动态功率分配（DPS 软件）+ 先进每瓦性能技术（WPPS/APPM）+ 45°C 液冷热效率
  - 动态功率分配：持续监控 GPU/机架/组级功率遥测，回收闲置功率余量（stranded headroom），在策略范围内重新分配
  - 功率预算优化：100 MW 案例分析（60% 用于 AI 负载，40% 被设施开销/机架损耗/运维低效消耗），静态机架配置造成功率闲置
  - DPS 控制循环：收集遥测 → 识别未用容量 → 重新分配 → 验证合规 → 响应功率事件
  - 工作负载配置功率方案（WPPS）：针对推理/训练/内存受限/计算受限的预验证配置文件
  - 应用性能与功率管理器（APPM）：将配置应用于 GPU，协同 NVIDIA Dynamo 优化跨机架性能
  - 45°C 温水液冷：提高自然冷却（free cooling）使用频率，降低 PUE，将冷却功率回收用于计算
  - 技术冷却系统（TCS）循环 + 设施冷却循环：GPU 冷板 → CDU → 冷水机/干冷却器，支持 PID 控制和 AI 智能体控制
  - 实测性能：GB200 NVL72（125 kW → 90 kW，39% 更多机架，1.5× 每瓦性能），Vera Rubin NVL72（136 kW → 101 kW，35% 更多机架，1.3-1.4× 每瓦性能）
  - 容量提升：在相同功率预算内可实现多达 40% 的 Rubin GPU 容量
  - 站点规模规划：固定功率范围 → PUE 调整 → 网络规划 → GPU 机架位置数量，支持生命周期容量目标（Day 1 训练为主 → 逐步转向推理）
  - DSX Exchange：开源事件总线，连接 DPS 与楼宇管理/电力监控/冷却基础设施/电网接口/计算调度器
  - 验证路径：DPS 文档 + NVL72 推理功率试点 + 站点热设计验证
- **技术价值**：A 级（AI 数据中心能效优化系统级方案，软件-硬件-设施三层协同，完整实施路径）

### 40. 指挥者与引擎：通往协同设计推理之路

- **原标题**：The Conductor and the Engine: A Path Towards Co-Designed Reasoning
- **作者**：Ganesh Venkatesh 等
- **日期**：2025-09-24
- **类型**：学术论文
- **来源**：arXiv:2509.19762
- **译文**：[works/arxiv-2509-19762-translation.md](../works/arxiv-2509-19762-translation.md)
- **原文**：https://arxiv.org/abs/2509.19762
- **核心创新**：
  - Coda（Conductor-driven Architecture）框架：协同设计外部编排与内部模型能力，优化 LLM 推理效率
  - 核心问题：解决"计算冗余"（外部框架与内部模型重复推理）和"指令遵循弱"（强推理模型难以完美遵循复杂指令）
  - 四大组件：自适应规划器（评估问题，规划多条执行路径）+ 执行器（迭代自我改进，问题重构）+ 自我反思（综合多次尝试，交叉融合）+ 验证器（多数投票或 LLM 评判）
  - 动态计算分配：困难问题调用多阶段重构和改进，简单查询快速通过，因任务制宜
  - 组件消融实验：规划器在科学推理（GPQA）显著，自我反思跨任务一致提升，验证器与理论最优（recall@best_of_N）差距明显
  - 自适应路径选择：数学问题支持"直接推理"或"代码生成"双路径，pass@10 成功率 100%（单路径各 93%）
  - 迭代精炼与执行反馈：捕获代码执行输出/错误信息，重构问题并指导模型改正，LiveCodeBench 提升显著（Qwen3 8B: 55.69 → 60.48）
  - 实验结果：Qwen3 32B + Coda 超越 DeepSeek R1、Qwen3 235B、o3-mini（AIME 2024: 90.70 vs 79.80/85.70/79.60）；GPT-OSS 20B/120B + Coda 位居 Artificial Analysis 排行榜顶部
  - 协同设计愿景：从固定模板转向动态编排，模型能力工具化（规划、分解、验证、反思），编排者从"提示器"升级为"计算思维的编排者"
- **技术价值**：A 级（推理优化工程实践方法论，中小模型超越大模型的系统级解决方案，完整消融实验与开源承诺）

### 41. DREAM：通过精炼目标特征和熵自适应交叉注意力融合实现多模态推测解码

- **原标题**：DREAM: Drafting with Refined Target Features and Entropy-Adaptive Cross-Attention Fusion for Multimodal Speculative Decoding
- **作者**：Yunhai Hu, Tianhua Xia, Zining Liu, Rahul Raman, Xingyu Liu, Bo Bao, Eric Sather, Vithursan Thangarasa, Sai Qian Zhang
- **日期**：2025-05-25
- **类型**：学术论文
- **来源**：arXiv:2505.19201
- **译文**：[works/arxiv-2505-19201-translation.md](../works/arxiv-2505-19201-translation.md)
- **原文**：https://arxiv.org/abs/2505.19201
- **代码**：https://github.com/SAI-Lab-NYU/DREAM.git
- **核心创新**：
  - 专为视觉-语言模型（VLM）设计的推测解码框架，解决 VLM 推理加速难题
  - 交叉注意力机制：将目标模型中间特征注入草稿模型，使用草稿 token 嵌入作为查询检索缓存目标特征，保持多模态信息完整性
  - 熵自适应特征选择：动态选择注意力熵最低的中间层特征监督草稿模型训练，提升预测准确性和 token 接受长度
  - 视觉 token 压缩：基于目标模型注意力权重计算重要性分数，保留 75% 关键视觉 tokens，实现 7% 额外加速
  - 三重损失函数：最终层特征对齐（$\mathcal{L}_{feat}$）+ 中间层蒸馏（$\mathcal{L}_{intermed}$）+ KL 散度（$\mathcal{L}_{\mathrm{KL}}$）
  - 树形解码：宽度 k=4、深度 6、最大草稿长度 32 tokens，结合 EAGLE-2 的 top-k 重排序和树掩码策略
- **实验结果**：
  - 模型覆盖：LLaVA-v1.6-Vicuna-7B/13B、Pixtral-12B、SmolVLM-2B、Gemma3-12B
  - 基准测试：MMT-Bench、SEED-Bench-2、ScienceQA、OCRBench、ChartQA、MathVista
  - 加速比：相比传统解码实现 1.5×-3.6× 加速，比 EAGLE-2 提升 20%-40%
  - 最佳性能：LLaVA-v1.6-Vicuna-13B 上达到 3.68× 加速（MMT-Bench, T=0）
  - Token 接受长度：平均 τ=2.36-5.51，显著优于 SPD、Kangaroo、Medusa、Hydra、EAGLE 1/2
  - 消融实验：交叉注意力机制贡献最大（移除后性能下降 52%-68%），动态熵选择优于静态层选择
- **技术价值**：A 级（VLM 推测解码领域填补空白，系统化方法论，5 个 VLM × 6 个基准 × 6 个基线的完整验证）

### 42. 别偷懒：CompleteP 实现计算高效的深度 Transformer

- **原标题**：Don't be lazy: CompleteP enables compute-efficient deep transformers
- **作者**：Nolan Dey, Bin Claire Zhang, Lorenzo Noci, Mufan Li, Blake Bordelon, Shane Bergsma, Cengiz Pehlevan, Boris Hanin, Joel Hestness
- **日期**：2025-05-02（v4: 2026-01-19）
- **类型**：学术论文
- **来源**：arXiv:2505.01618v4
- **译文**：[works/arxiv-2505-01618-translation.md](../works/arxiv-2505-01618-translation.md)
- **原文**：https://arxiv.org/abs/2505.01618
- **代码**：https://github.com/EleutherAI/nanoGPT-mup/tree/completep
- **核心创新**：
  - CompleteP 参数化方法：设置残差缩放因子 α=1，首次实现深度方向的超参数迁移（depth-wise HP transfer）
  - 三个理论必要条件（desiderata）：稳定初始化 + 最大残差流更新 + 完全特征学习（非懒惰学习）
  - 懒惰学习（lazy learning）诊断：证明 α=0.5 和 μP 存在懒惰学习问题，只有 α=1 实现所有层的完全特征学习
  - 扩展参数化规则：LayerNorm 学习率 η_base · m_L^(α-1)，AdamW 权重衰减 λ_base · m_N，AdamW ε 参数动态调整
  - 计算最优形状重新审视：CompleteP 使 N:L≈10 保持计算最优（μP 需要 N:L≈39），为低内存硬件的权重流式传输场景提供更大灵活性
- **实验结果**：
  - 深度范围：2-128 层（超过 LLaMA-405B 的 126 层），宽度 256-1984
  - 模型规模：75M-1.9B 参数（非嵌入参数），20 TPP 和 200 TPP 两种训练预算
  - 数据集：SlimPajama 预训练 + 6 个下游任务（HellaSwag, ARC-Easy, LAMBADA, RACE, PIQA, BoolQ）
  - FLOP 节省：1.9B 参数模型在最优 N:L 下节省 11.8%，在最深配置（N:L=4.6, L=179）下节省 34.4%
  - 超参数迁移验证：α=1 在 2-128 层范围内学习率和初始化标准差保持稳定，μP 和 α=0.5 需要重新调优
  - 下游任务：CompleteP 在最优和最深配置下均优于 μP 和 α=0.5，平均任务准确率提升 0.9-4.2 个百分点
  - 硬件平台：Cerebras CS-3 系统，最大训练规模 1.9B 参数 × 30B tokens
- **技术价值**：A 级（解决深度模型训练的根本性问题，完整理论框架 + 大规模实验验证 + 开源实现，填补参数化方法技术空白）

### 43. PTPP-Aware 适应缩放定律：预测未见预训练预算下的领域适应性能

- **原标题**：PTPP-Aware Adaptation Scaling Laws: Predicting Domain-Adaptation Performance at Unseen Pre-Training Budgets
- **作者**：Avraham Sheinin, Natalia Vassilieva, Shaheer Muhammad (Cerebras Systems), Preslav Nakov (MBZUAI)
- **日期**：2025-10-27
- **类型**：学术论文
- **来源**：arXiv:2510.23198
- **译文**：[works/arxiv-2510-23198-translation.md](../works/arxiv-2510-23198-translation.md)
- **原文**：https://arxiv.org/abs/2510.23198
- **核心创新**：
  - 将预训练预算（PTPP，tokens-per-parameter）作为显式变量纳入 CPT 缩放定律，实现跨预算预测
  - 三种 PTPP-aware 公式形式：加性先验（下界调节）、门控数据指数（学习曲线形状调节）、门控+下界（双重作用）
  - 早期阶段预测验证：在 PTPP={15,31} 上拟合的定律准确预测 PTPP=279 的目标损失，优于 PTPP-agnostic 基线
  - 锚点机制：在评估阶段添加 20 个小规模（241M）校准点，以低成本提升预测精度（斜率→1）
  - 多语言实验：英语/阿拉伯语→法语适应，跨 4 个模型规模（241M-8.1B）和 3 个回放比例验证
  - 约束优化应用：在计算限制下规划最优回放比例（34%）和适应 token 预算（8.9 ATPP），同时满足目标性能和遗忘约束
  - 实验发现：PTPP 同时影响损失下界和适应效率；首选函数形式依赖领域和监督程度；少样本锚点有效提升校准
- **技术价值**：A 级（CPT 缩放定律预测能力重大突破，填补跨预算预测空白，方法论完整且具备实践指导价值）

### 44. 校准推理：面向动态高效问题求解的解释性验证器

- **原标题**：Calibrated Reasoning: An Explanatory Verifier for Dynamic and Efficient Problem-Solving
- **作者**：Anisha Garg, Engin Tekin, Yash More, David Bick, Nishit Neema, Ganesh Venkatesh (Cerebras)
- **日期**：2025-09-24
- **类型**：学术论文
- **来源**：arXiv:2509.19681 | NeurIPS 2025 Workshop: Efficient Reasoning
- **译文**：[works/arxiv-2509-19681-translation.md](../works/arxiv-2509-19681-translation.md)
- **原文**：https://arxiv.org/abs/2509.19681
- **核心创新**：
  - 成对解释性验证器（Explanatory Verifier）：通过 GRPO 强化学习训练，输出校准置信度分数 + 自然语言推理
  - 成对比较框架：对两个候选答案进行关系分析，而非单独评估
  - 连续评分机制：0-10 评分尺度 + 奖励塑形（二元交叉熵变体），鼓励校准输出
  - 关键能力：识别"两个答案都错误"的场景，多数投票失效时仍能成功
  - 效率提升：best-of-n 采样中 token 消耗减少 1-3×，准确率提升 2-6 个百分点
  - 涌现能力：验证器在生成任务上性能不降反升（pass@1 相当）
  - 训练数据：3,634 样本对（628 问题），Numina Math + CodeForces + LeetCode
  - 两阶段训练：数学（MSL 8K）→ 数学+代码（MSL 16K），动态过滤 + 熵系数
- **实验验证**：
  - AIME 2024/2025：准确率提升 2-6 个百分点
  - Token 效率：Qwen3-32B 在 AIME 2025 上节省 25% tokens（0.77 准确率）
  - 校准分析：评分与实际正确率高度一致，优于基线模型
  - 跨模型泛化：8B 验证器有效评估 32B 模型输出
- **技术价值**：A 级（首次系统性训练成对解释性验证器，测试时计算扩展重要突破，方法论完整，实验充分）

### 45. 量化感知修复：一个超越其全精度原模型的压缩4位模型

- **原标题**：Quantization-Aware Healing: A Practical Recipe for Recovering Compressed, 4-Bit LLMs
- **作者**：Multiverse Computing Team
- **日期**：2026-08-07
- **类型**：技术博客（配套论文：arXiv:2608.20953）
- **来源**：Hugging Face Blog
- **译文**：[works/quantization-aware-healing-translation.md](../works/quantization-aware-healing-translation.md)
- **原文**：https://huggingface.co/blog/MultiverseComputingCAI/quantization-aware-healing
- **核心创新**：
  - 量化感知修复（QAH）：直接从原始未压缩模型蒸馏到4位量化学生，而非从已恢复的bfloat16检查点蒸馏
  - 重新定义量化阶段：从"有损后处理步骤"转变为"第二轮完整蒸馏过程"
  - 训练稳定性优势：KL蒸馏锚定固定教师分布，避免QAT的崩溃风险
  - 分块KL散度损失：支持长达32k tokens的长上下文修复，适应固定GPU内存预算
  - GPT-OSS 120B→60B→MXFP4完整流水线：4位模型在9个基准测试中的7个上超越bfloat16源模型
- **实验验证**：
  - 9项基准测试：AA-LCR (+7.4)、AIME 2025 (+5.6)、Aider (+2.7)、τ²-bench (+2.3)、GPQA Diamond (+1.7)、IFBench (+1.5)、LiveCodeBench (+1.0)
  - 最大提升在压缩通常最损害的能力：长上下文推理和数学问题求解
  - QAH vs QAT对比：训练速度快7倍（100步 vs 700步），QAH保持稳定而QAT在1200步时崩溃19个点
  - 效率收益：4位精度使权重内存减少4倍，参数减半使计算量减半，综合约8倍效率提升
  - 开源模型：Hypernova-60B（60B参数，MXFP4量化）
- **技术价值**：A 级（量化修复方法论突破，颠覆"量化必然损失精度"假设，工业级验证完整，开源模型可直接应用）

### 46. Maia 200：用于大规模 AI 加速的软件定义数据流系统

- **原标题**：Maia 200: A Software Defined Dataflow System for Large-scale AI Acceleration
- **作者**：Sherry Xu, Marco Heddes, Jackson Peng, Tom Savell, Monica Tang, Prashant Ranjan, Jesse Benson, Ofer Dekel, Saurabh Dighe, Anupama Kurpad, Artour Levin, Matthew Mattina, George Petre, Cheng Tang, Yuan Yu, Li Zhang, Torsten Hoefler（Microsoft Corporation）
- **日期**：2026-08-25
- **类型**：学术论文
- **来源**：arXiv:2608.24664
- **译文**：[works/arxiv-2608-24664-translation.md](../works/arxiv-2608-24664-translation.md)
- **原文**：https://arxiv.org/abs/2608.24664
- **核心创新**：
  - SDLA 架构范式：软件定义局部访问数据流架构（Software Defined Locally Accessed Dataflow Architectures），将控制流与数据流分离，从线程中心转向数据移动中心
  - 数据管理分类法：扩展 Flynn 分类法，提出数据访问（局部/全局）× 数据移动（Load/Store/软件定义）二维分类体系
  - 顶级性能：10,145 Tflop/s FP4 / 5,072 Tflop/s FP8，750W TDP，7 TB/s HBM 带宽
  - 矩阵乘法性能：BF16 达峰值的 99.69%，FP8 达 96%
  - 显式可编程暂存存储器：详细论证 Scratchpad vs Cache 的优势，数据无关工作负载的静态数据移动规划
  - 层次化架构：Device → Cluster（4个）→ Tile（9-10个）→ TTU/TVP，每层配备专用控制处理器、SRAM、DMA、同步引擎
  - 数据流 ISA：包含前置条件、宏指令、后置条件的指令集架构，信号量驱动异步执行
  - 大规模网络：28 个集成 400 Gbps AI 网络控制器（ANC），ATLv2 传输协议，支持 6,144 芯片扩展
  - 实际部署：已在 Microsoft Azure 生产环境运行，节省 30% TCO 和 15% 能耗
  - 端到端验证：Qwen 2.5 7B 模型实测 2,434 tokens/s，达预估性能的 70%+
- **技术价值**：S 级（工业界最高水平的 AI 加速器架构论文，SDLA 概念可能影响整个行业，从理论到实现到部署的完整闭环，TSMC 3nm 工艺 140B 晶体管）

### 47. 使用集成光子学的可编程传输中计算

- **原标题**：Programmable Compute-in-Transit using Integrated Photonics
- **作者**：Imon Kundu, Livi Hammond, Jamie Todd, Kriti Goel, Peter Simpson, Jaganath Rajendra, Florent Michel, Jack Crawford, Flavio Bergamaschi, Robert Todd, Nick New（Optalysys）
- **日期**：2026-08-21
- **类型**：学术论文
- **来源**：arXiv:2608.21536 [cs.AR]
- **译文**：[works/arxiv-2608-21536-translation.md](../works/arxiv-2608-21536-translation.md)
- **原文**：https://arxiv.org/abs/2608.21536
- **核心创新**：
  - 传输中计算（Compute-in-Transit）架构：将计算嵌入数据传输路径，在数据移动过程中直接执行运算，解决 AI 和密码学中的数据移动瓶颈
  - 光子集成电路（PIC）原型：集成 MZM 调制器、光学傅里叶变换（OFT）器件、平衡光电二极管、热光相移器
  - 可编程串行计算流水线：在标准 QSFP56 端口的高速收发器通道上运行，支持 FFT、NTT、MAC、模运算等操作
  - 性能指标：14 GBaud/s（28 Gbps PAM4）运行速率，接口支持 56 GBaud/s（112 Gbps PAM4），模块功耗 9.7W
  - 全同态加密（FHE）验证：OpenFHE CKKS 自举流程，65536 点 NTT，约 420 GB 流数据，功能正确性已验证
  - 后量子密码学（PQC）应用：集成 ML-KEM（FIPS 203 标准），验证光子计算在格密码学工作负载中的适用性
  - 未来路线图：112 GBaud/s 单片集成，45 GFLOPS FP4 MAC，额外功耗仅 1 pJ/bit
- **技术价值**：A 级（光子计算从理论到硬件原型的重要突破，针对现实数据移动瓶颈提供创新解决方案，在 FHE 和 PQC 场景验证实用性）

### 48. Cerebras CS-4 发布：最快的 AI 加速器再次提速

- **原标题**：Introducing Cerebras CS-4: The Fastest AI Gets Faster
- **作者**：Angela Yeung, Eric Gardner
- **日期**：2026-08-27
- **类型**：产品发布技术博客
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-cs4-translation.md](../works/cerebras-cs4-translation.md)
- **原文**：https://www.cerebras.ai/blog/introducing-cerebras-cs-4
- **核心创新**：
  - 性能突破：推理速度比 GPU 快达 30 倍，10T 参数模型达到每秒 1000 个 token
  - 基于三颗 WSE-3 Turbo 晶圆级引擎处理器构建
  - 晶圆间互连延迟降低到 2 微秒，保持超大规模模型的交互式体验
  - 每瓦吞吐量比 CS-3 提高 10 倍
  - Nexus 平台架构：模块化机架设计，计算/供电/I/O 解耦
  - 晶圆级背包（Wafer-Scale Backpack）：自包含计算模块，组件减少 50%，部署时间从数天缩短到数小时
  - 高密度供电：电源转换距离处理器近 100 倍，几乎消除板级功耗损失
  - 分离式推理原生支持：将 prefill 和 decode 分配到异构硬件（AMD Helios、AWS Trainium 等）
  - 模块化 I/O 子系统：RoCE v2 RDMA + 直连晶圆链路，支持无交换机连接
- **技术价值**：A 级（推理硬件系统工程重大创新，模块化架构实现部署时间数量级缩短，分离式推理原生硬件支持，与第 36 篇分离式推理概念形成工程实现互补）

---

### 49. FlashAccel：利用高带宽闪存实现高吞吐量 LLM 推理

- **原标题**：FlashAccel: Leveraging High-Bandwidth Flash (HBF) for High-Throughput LLM Inference
- **作者**：Xinyu Wang, Yalong Xue, Xiaotian Sun, Xiaoyu Zhang, Xinjiang Zhang, Chunmeng Dou, Xueqi Li, Xiaoming Chen（中科院计算所）
- **日期**：2026-07-11
- **类型**：学术论文
- **来源**：arXiv:2607.10186 [cs.AR]
- **译文**：[works/arxiv-2607-10186-translation.md](../works/arxiv-2607-10186-translation.md)
- **原文**：https://arxiv.org/abs/2607.10186
- **核心创新**：
  - 高带宽闪存（HBF）集成方案：将 HBF 与 HBM 混合集成到 GPU，突破 LLM 推理的内存容量瓶颈
  - 硬件-软件协同设计：架构层（分布式 SRAM 缓存隐藏 4μs 访问延迟）+ 数据布局层（权重按访问顺序重排、KV 缓存动态 Scatter-Gather）+ 系统层（HBF 感知存储管理 + 编程模型）
  - 权重布局优化：按执行顺序重排权重，减少平面负载不均衡（L_max/L̄ 从 1.5 降至接近 1）
  - KV 缓存布局：token 主序布局 + 动态 Scatter-Gather 机制，平衡平面负载并避免存储体冲突
  - HBF 技术可行性：6 个 HBF 堆栈集成，SLC 闪存耐久性足够支持 LLM 推理工作负载（55TB/天 vs 27TB/天需求）
  - 显著性能提升：100ms 延迟约束下，吞吐量提升 2.49×，能效提升 1.93×（vs HBM-only GPU）
- **技术价值**：S 级（首次系统性提出 HBF 用于 LLM 推理，填补存储系统与 LLM 推理结合的空白，完整的问题分析-设计方案-实验验证，中科院计算所在 AI 系统架构的前沿探索）

### 50. FLINT：利用高带宽闪存高效实现容量可扩展的 LLM 推理加速

- **原标题**：FLINT: Efficiently Leveraging High Bandwidth Flash for Capacity-Scalable LLM Inference Acceleration
- **作者**：Geraldo F. Oliveira, Arash Tavakkol, Xiangyu Zhu, Ahmet Caner Yüzügüler, Vamanan Arulchelvan, Lukas Cavigelli, Renzo Andri, Mohammad Sadrosadati, Jia Xinglei, Onur Mutlu, Zhou Ke, Shai Bergman, Ji Zhang（华为技术瑞士 AG、华为技术有限公司、ETH Zürich、HUST）
- **日期**：2026-08-25
- **类型**：学术论文
- **来源**：arXiv:2608.25062 [cs.AR]
- **译文**：[works/arxiv-2608-25062-translation.md](../works/arxiv-2608-25062-translation.md)
- **原文**：https://arxiv.org/abs/2608.25062
- **核心创新**：
  - 工作负载驱动的 HBF 基板设计：从动态读访问流驱动 HBF，而非静态编译时预测
  - 突发缓冲控制器（Burst-Buffer Controller）：动态合并细粒度读请求，利用 HBF 内部页缓冲和缓存缓冲，消除专用 SRAM 暂存缓冲区
  - 幻影平面刷新（Phantom-Plane Refresh）：N+1 物理平面设计，一个离线作为幻影平面吸收刷新流量，将刷新操作从关键推理路径移除
  - 只读闪存转换层（Read-Only FTL）：突发传输粒度地址转换（256K 条目 vs 传统 SSD 的 128M 条目），简化为突发转换表 + 块粒度重定位表 + 读计数器
  - 解决三大 HBF 采用挑战：静态预取低效（H³ 浪费 86-96% 流量）、在线刷新阻塞（单次刷新 54.2ms）、通用 FTL 过度配置
  - 显著性能提升：解码吞吐量比 HBM-only 提升 2.2×、比 H³ 提升 6.2×；能耗比 H³ 降低 6.8×；满足 50ms TPOT SLO 所需 GPU 封装减少 3.1×
  - 在 6 个生产 LLM 上验证（DeepSeek-V3/V4-Pro、Qwen3-235B、Llama-4 Maverick、Kimi K2、Llama 3.1-405B）
  - 硬件成本可控：HBF die 面积增加 3.1%，base die 增加 3.9mm²（7nm 工艺）
  - 可靠性保证：幻影平面刷新使设备寿命在 10⁵ P/E cycles 下达 29 天（连续解码）至 0.8 年（10⁶ cycles）
- **技术价值**：S 级（首个工作负载驱动的 HBF 推理系统，解决超大 LLM 单 GPU 部署难题，幻影平面刷新为闪存可靠性管理提供新范式，完整的问题识别-机制设计-实验验证闭环，HBF 商业化前夜的关键技术参考）

### 51. TensorLift：通过 MLIR 语义提升从加速器 RTL 自动提取张量级 ISA 语义

- **原标题**：TensorLift: Automatic Extraction of Tensor-Level ISA Semantics from Accelerator RTL via MLIR Semantic Lifting
- **作者**：Ruijie Gao, Haoran Jin, Jirong Yang, Nathaniel Bleier（密歇根大学、德克萨斯大学奥斯汀分校）
- **日期**：2026-04-15（arXiv v1），2026-08-26（v3）
- **类型**：学术论文（ICCAD 2026 会议论文）
- **来源**：arXiv:2604.13523
- **译文**：[works/arxiv-2604-13523-translation.md](../works/arxiv-2604-13523-translation.md)
- **原文**：https://arxiv.org/abs/2604.13523
- **核心内容**：首个从 RTL 自动提取张量级 ISA 语义的 MLIR 管道，8 遍优化从位级算术恢复张量结构（MAC 模式检测、饱和语义、循环重建、linalg 提升），在 Gemmini/VTA 上验证，代码压缩 24.8%-92.9%，生成的编译器后端性能与手写内核持平（1.014×），完成 RTL → TAIDL → ACT → XLA 完整自动化路径
- **技术价值**：S 级（开创性系统，填补 RTL 到 ISA 自动提取空白，消除加速器软件栈最大瓶颈，完整方法论 + 形式化验证 + 端到端评估）

### 52. Zomboss：重新思考新兴加速器的智能体内核生成

- **原标题**：Rethinking Agentic Kernel Generation for Emerging Accelerators
- **作者**：Ruijie Gao, Jirong Yang, Barry Lyu, Haoran Jin, Nathan Bleier（密歇根大学、德克萨斯大学奥斯汀分校）
- **日期**：2026-08-01
- **类型**：学术论文
- **来源**：arXiv:2608.00894
- **译文**：[works/arxiv-2608-00894-translation.md](../works/arxiv-2608-00894-translation.md)
- **原文**：https://arxiv.org/abs/2608.00894
- **核心创新**：
  - 编译器中介的智能体框架：将机器语义编译一次形成可复用边界，神经智能体专注工作负载相关映射决策
  - 符号化映射引擎：补全并合法化智能体提案，保证正确性
  - 双架构实现：Gemmini（枚举式选择）、PLENA（条件区域搜索）
  - 56/56 工作负载 100% 正确率，Gemmini 加速 3.34×、PLENA 加速 1.10×
  - 推理 token 减少 71.2%（Gemmini）和 54.2%（PLENA）
- **技术价值**：A 级（首次系统化解决加速器内核生成的智能体–编译器协作问题，编译器 × AI 智能体交叉领域突破）

### 53. 层序反转：重新审视大语言模型中的潜在多跳推理

- **原标题**：Layer-Order Inversion: Rethinking Latent Multi-Hop Reasoning in Large Language Models
- **作者**：Xukai Liu, Ye Liu, Jipeng Zhang, Yanghai Zhang, Kai Zhang, Qi Liu（中国科学技术大学、香港科技大学）
- **日期**：2026-01-07（v1），2026-08-26（v2）
- **类型**：学术论文
- **来源**：arXiv:2601.03542
- **译文**：[works/arxiv-2601-03542-translation.md](../works/arxiv-2601-03542-translation.md)
- **原文**：https://arxiv.org/abs/2601.03542
- **核心创新**：
  - 首次发现层序反转现象：后续跳实体比桥接实体更早在浅层变得可解码，挑战跳对齐电路假设
  - 概率召回-提取框架：用概率视角统一解释多跳推理、捷径学习、链式思考等现象
  - 水平召回机制：知识不仅垂直跨层召回，还水平跨 token 召回
  - 直觉式信号：最后 token 的浅层召回作为答案选择信号，在较弱模型和高跳查询中效果更强
  - 系统验证：MQuAKE 数据集（2-4 跳），综合运用 Patchscopes、因果干预、隐藏状态相似度分析
  - 失败诊断：多跳失败源于深层跳知识的浅层召回不足或深层注意力提取不足
- **技术价值**：A+ 级（挑战主流假设的开创性工作，提出概率框架重新定义多跳推理理解，方法论严谨，统一解释多种现象）

### 54. 揭秘语言模型的强化学习后训练

- **原标题**：Demystifying Reinforcement Learning Post-Training of Language Models
- **作者**：Donovan Clay, Saket Gollapudi, Sankar Harilal, Min Jang, Jacob Morrison, Sewoong Oh, Natasha Jaques
- **机构**：University of Washington; Allen Institute for AI
- **日期**：2026-08-24
- **类型**：学术论文
- **来源**：arXiv:2608.24949
- **译文**：[works/arxiv-2608-24949-translation.md](../works/arxiv-2608-24949-translation.md)
- **原文**：https://arxiv.org/abs/2608.24949
- **核心创新**：
  - 系统性解构 RL 后训练机制，通过受控实验隔离基础模型分布、奖励粒度、提示分布的影响
  - 覆盖原则实证验证：稀疏奖励下，基础模型概率质量决定后训练成功
  - 密集奖励克服探索瓶颈：充分密集的奖励可教会模型基础分布支持度趋近零的新行为
  - 提示分布调节虚假奖励效果：狭窄分布 → 针对性强化/破坏；广泛分布 → 全局遗忘
  - SFT+/SFT- 实验设计：人为操纵基础分布，在受控环境精确测量因果关系
  - 从熵与概率质量重分配视角分析预训练、SFT、RL 各阶段
  - 调和文献矛盾：统一解释"虚假奖励"现象、pass@k 局限性、RL 能否学习新行为
- **技术价值**：S 级（填补 RL 后训练机制理解空白，调和文献矛盾，为"RL 是否能学习新行为"提供细致答案，明确定位为教学导向的 primer，连接经典 RL 与 LLM 后训练的桥梁）

### 55. 前缀滑动：实现高效的测试时扩展

- **原标题**：Prefix Sliding for efficient test-time scaling
- **作者**：Niklas Muennighoff, Zhengyang Wang, Zeyi Chen, Weijia Shi, Binyuan Hui, John Yang, Dapeng Jiang, Mika Senghaas, Fares Obeid, Johannes Hagemann, Sami Jaghouar, Ludwig Schmidt, Percy Liang, Jason Wei, Andrew Y. Ng, Luke Zettlemoyer, Yejin Choi, Mike Lewis
- **日期**：2026-08-26
- **类型**：学术论文
- **来源**：arXiv:2608.26070
- **译文**：[works/arxiv-2608-26070-translation.md](../works/arxiv-2608-26070-translation.md)
- **原文**：https://arxiv.org/abs/2608.26070
- **核心创新**：
  - 前缀滑动方法：推理时只保留前缀（系统指令、工具）和最近W个token的滑动窗口，丢弃中间推理token
  - 核心洞察：大多数中间推理token随推理继续而失去重要性，前缀和最近token始终保持高重要性
  - 恒定内存成本：无论推理长度T多大，内存使用保持O(P+W)而非O(T)，每token成本恒定
  - 无需训练加速：使现有模型快3倍，同时保持性能（W=4096在GPQA、MATH500、AIME25上与全注意力相当）
  - 支持超长RL训练：通过截断反向传播（TBPTT），成功训练超过10万token的推理轨迹，4×W上下文保证梯度准确性
  - 定制FlashAttention内核：块内掩码 + 块间跳过，推理速度与常规滑动窗口相当
  - 优于替代方案：消融实验证明优于last-k（token重处理开销）、summary（多次迭代质量下降）、vanilla sliding window（忘记任务信息）
  - 单一超参数：仅窗口大小W，最小复杂度实现最佳性能-效率权衡
- **技术价值**：A+ 级（解决长上下文推理成本痛点，方法简单有效，作者阵容顶级，开箱即用支持预训练模型，为测试时扩展开辟新可能）

### 56. 理解大语言模型推理的能耗扩展：跨上下文长度与注意力架构的研究

- **原标题**：Understanding the Energy Scaling of Large Language Model Inference Across Context Lengths and Attention Architectures
- **作者**：Molka Chkir, Syed Muhammad Danish, Jos Höll, Arghavan Asad
- **日期**：2026-08-25
- **类型**：学术论文
- **来源**：arXiv:2608.25096
- **译文**：[works/arxiv-2608-25096-translation.md](../works/arxiv-2608-25096-translation.md)
- **原文**：https://arxiv.org/abs/2608.25096
- **核心创新**：
  - 首次系统对比 MHA、GQA、GQA+SWA 三种注意力机制的解码阶段能耗扩展特性
  - 使用 NVIDIA A100 硬件计数器（NVML）进行硬件级能耗测量，隔离解码阶段
  - 关键发现：注意力机制是能耗扩展主导因素（MHA 增长 17-18%，GQA 仅 3-4%）
  - 模型规模决定基线能耗，注意力机制决定扩展成本（双因素分解）
  - 序列内能耗漂移：MHA 随 KV cache 增长能耗逐步增加，GQA+SWA 完全消除漂移
  - 批处理是最有效优化手段：能耗和延迟同时降低最多 87%
  - 为长上下文推理部署提供定量架构选择依据
- **技术价值**：A 级（填补注意力机制能耗扩展研究空白，方法论严谨，为模型部署提供实证指导）

### 57. SelfGraphRAG: 用合成问答生成弥合基于图的 RAG 中的监督空白

- **原标题**：SelfGraphRAG: Bridging the Supervision Gap in Graph-Based RAG with Synthetic QA Generation
- **作者**：Ben Lagnese, Manas Gaur
- **日期**：2026-08-25
- **类型**：学术论文
- **来源**：arXiv:2608.25123
- **译文**：[works/arxiv-2608-25123-translation.md](../works/arxiv-2608-25123-translation.md)
- **原文**：https://arxiv.org/abs/2608.25123
- **核心创新**：
  - 自监督框架：从知识图谱结构自动生成合成问答对，无需人工标注即可训练图检索模型
  - 双类型问答生成：多跳问题（训练跨非相邻节点推理）+ 节点摘要问题（训练邻域证据聚合）
  - 端到端流水线：Doc2Graph（图构建）→ SynthGen（合成数据生成）→ GraphLM（检索模型训练）
  - 实验验证：在 MoreHopQA、MultiHop-RAG、PubMedQA 三个基准上优于 RAG、GraphRAG、LightRAG
  - MultiHop-RAG 上 F1 提升显著：24.62 vs 2.60（RAG）、0.98（LightRAG）
  - 本地模型栈：使用 Llama2-7b/Mistral-7b，无需专有 API，适用于私有语料库场景
  - 解决 Graph RAG 核心瓶颈：图检索模型需要标注问答数据，但自动抽取的知识图谱无标注
- **技术价值**：A 级（填补 Graph RAG 实际部署的监督学习空白，提供从问题定义到方法论到实验验证的完整闭环，为无标注场景下的图检索训练提供可复现方案）

### 58. 基于MLLM路由的异构集成模型：实现鲁棒的跨数据集图像分类

- **原标题**：MLLM-Routed Heterogeneous Ensembles for Robust Cross-Dataset Image Classification
- **作者**：Daniel Perkins, John Squires, Janou Milligan, Chandra Raskoti, Linda Ungerboeck（田纳西大学）
- **日期**：2026-08-27
- **类型**：学术论文
- **来源**：arXiv:2608.13463v2
- **译文**：[works/arxiv-2608-13463-translation.md](../works/arxiv-2608-13463-translation.md)
- **原文**：https://arxiv.org/abs/2608.13463
- **核心创新**：
  - ARMDIL框架：用零样本MLLM智能体替代传统训练型路由器，实现动态路由
  - 异构集成：整合ResNets、自监督学习（SSL）、视觉语言模型（VLM）三大架构族
  - 智能路由机制：MLLM（Gemma-4-12B）作为域分类器 + 图像质量评估（模糊度、亮度、对比度、噪声）+ 链式思考推理
  - 跨域评估：在CIFAR10（自然图像）、EuroSAT（卫星）、FER2013（人脸表情）、OrganAMNIST（医学影像）四个视觉域验证
  - 性能指标：90.78%准确率，超过最佳单一骨干网络（DINOv3）1.17%，仅比训练型NN-Router低0.40%但F1高0.30%
  - 零样本优势：无需路由训练，通过prompt修改即可适配新域，提供自然语言推理过程增强可解释性
  - 域路由准确率：FER2013达99.82%（最佳），EuroSAT为78.20%（MLLM最不确定的域）
  - 消融实验：自洽性（self-consistency）和图像质量统计对不同域的影响，CoT推理对路由决策的贡献
- **技术价值**：A 级（MLLM作为智能体路由器的重要应用突破，跨域泛化是实际部署关键问题，零样本路由避免额外训练成本，提供开源实现）

### 59. Cocoon：基于相关噪声的差分隐私训练系统架构

- **原标题**：Cocoon: A System Architecture for Differentially Private Training with Correlated Noises
- **作者**：Donghwan Kim, Xin Gu（宾夕法尼亚州立大学）；Jinho Baek, Timothy Lo, Younghoon Min, Kwangsik Shin, Jongryool Kim（SK 海力士）；Jongse Park（韩国科学技术院）；Kiwan Maeng（宾夕法尼亚州立大学）
- **日期**：2026-07
- **类型**：学术论文
- **来源**：USENIX OSDI 2026
- **译文**：[works/osdi26-kim-donghwan-translation.md](../works/osdi26-kim-donghwan-translation.md)
- **原文**：https://www.usenix.org/conference/osdi26/presentation/kim-donghwan
- **核心创新**：
  - 异构噪声历史管理：智能分区存储噪声历史矩阵到 GPU/CPU/CXL 内存三层，根据访问模式动态迁移（热噪声-温噪声-冷噪声）
  - 稀疏嵌入优化：惰性噪声生成（仅为实际访问的嵌入生成噪声）+ 增量更新（紧凑表示存储非零条目）+ 有损压缩（冷噪声量化）
  - 近内存处理集成：利用 NMP 设备卸载随机数生成、矩阵运算、压缩/解压缩，减少数据移动
  - 性能突破：1.23-10.82× 加速（ResNet-50 1.23×、BERT-Large 4.87×、DLRM 10.82×）
  - 内存优化：峰值 GPU 内存使用量减少 40-65%
  - 真实硬件验证：基于 FPGA 的 NMP 原型（Xilinx Alveo U280）+ CXL 内存扩展
  - 解决相关噪声机制的系统挑战：DP-FTRL 和 Matrix Mechanism 的噪声历史达数十到数百 GB，超出 GPU 内存容量
- **技术价值**：A 级（填补差分隐私训练系统优化空白，OSDI 2026 系统顶会，完整的性能特征分析-系统设计-真实硬件实现闭环，为隐私保护 AI 的实际部署提供关键系统支持）

### 60. Prot42：面向目标感知蛋白质结合剂生成的新型蛋白质语言模型家族

- **原标题**：Prot42: a Novel Family of Protein Language Models for Target-aware Protein Binder Generation
- **作者**：Mohammad Amaan Sayeed 等（Inception Institute of Artificial Intelligence, 阿联酋；Cerebras Systems, 美国）
- **日期**：2025-04-06
- **类型**：学术论文
- **来源**：arXiv:2504.04453 [q-bio.BM]
- **译文**：[works/arxiv-2504-04453-translation.md](../works/arxiv-2504-04453-translation.md)
- **原文**：https://arxiv.org/abs/2504.04453
- **核心创新**：
  - 首个将 LLaMA decoder-only 架构成功迁移到蛋白质语言建模的工作
  - 支持最长 8,192 个氨基酸序列（远超现有 pLM 的 ~1,024 限制），通过渐进式持续预训练（1K→2K→4K→8K tokens）
  - 参数规模：500M（Base）和 1.1B（Large），在 Cerebras CS-2（850,000 AI 核心）上训练
  - 仅基于序列的蛋白质结合剂生成：无需 3D 结构或结合位点信息，实现高亲和力结合剂设计
  - PEER benchmark 14 项任务展示 SOTA 性能（β-内酰胺酶活性预测 0.876 斯皮尔曼相关系数）
  - 多模态扩展：结合 Gene42 基因组嵌入，生成 DNA 序列特异性结合蛋白
  - 对 7 个治疗靶标的结合剂生成（BHRF1, SARS-CoV-2 RBD, IL-7Rα, PD-L1, TrkA, VEGF-A, TNFα）展示强预测亲和力
  - 模型开源：HuggingFace 公开发布（Omics42 平台，包括 Gene42 和 Chem42）
- **技术价值**：A+ 级（AI 大模型技术在计算生物学的重大突破，填补仓库蛋白质/生物 LM 空白，上下文长度突破对多结构域蛋白建模意义重大）

### 61. OSWorld-Human：计算机使用代理效率基准测试

- **原标题**：OSWorld-Human: Benchmarking the Efficiency of Computer-Use Agents
- **作者**：Reyna Abhyankar, Qi Qi, Yiying Zhang
- **日期**：2026-05-18
- **类型**：学术论文
- **来源**：arXiv:2506.16042v2
- **译文**：[works/osworld-human-translation.md](../works/osworld-human-translation.md)
- **原文**：https://arxiv.org/abs/2506.16042
- **核心创新**：
  - 首次系统研究：对计算机使用代理（CUA）的时序性能进行首次系统性分析，发现LLM调用（规划/判断/反思）占总延迟的75-96%
  - OSWorld-Human基准：手工标注369个任务的最优人类轨迹，提供动作分组策略（单步vs分组）
  - WES评估指标：加权效率分数，综合考虑成功率与步数效率，惩罚低效的失败轨迹
  - 关键发现：最佳代理（Agent S2 w/ Gemini 2.5）仍需2.7-4.3倍于人类的步数，23%失败源于视觉定位错误
- **技术价值**：A 级（首次系统性研究 CUA 时序性能，OSWorld-Human 基准填补人类基线空白，WES 评估指标创新，揭示 LLM 延迟瓶颈与视觉定位问题）

### 62. BOOST：面向低秩大语言模型的瓶颈优化可扩展训练框架

- **原标题**：BOOST: BOttleneck-Optimized Scalable Training Framework for Low-Rank Large Language Models
- **作者**：Zhengyang Wang, Ziyue Liu, Ruijie Zhang, Avinash Maurya, Paul Hovland, Bogdan Nicolae, Franck Cappello, Zheng Zhang
- **日期**：2025-12-13
- **类型**：学术论文
- **来源**：arXiv:2512.12131v2
- **译文**：[works/arxiv-2512-12131-translation.md](../works/arxiv-2512-12131-translation.md)
- **原文**：https://arxiv.org/abs/2512.12131
- **核心创新**：
  - 瓶颈感知张量并行（BTP）：将 TP 分块边界移至低秩瓶颈处，沿大维度切分、在低维度通信，通信量减少 5.7× vs 朴素低秩 TP
  - 在线 RMSNorm：融合统计量交换到 TP 集合通信，消除独立的小负载通信，保持数学等价性和数值稳定性
  - 线性层分组：下投影拼接 + 上投影批量 GEMM，减少核函数启动、提升算术强度和有效带宽
  - 无通信低秩激活检查点：重前向完全在 TP 分块内部，利用低秩激活节省内存的同时无额外通信开销
  - 性能突破：1.46-1.91× 加速 vs 全秩基线，1.87-2.27× 加速 vs 朴素低秩 TP（1B-40B 模型，NERSC Perlmutter）
  - 通用性：适用于多种瓶颈架构（SVD、CoLA、LaX），提供可组合的 Nanotron 引擎实现
  - 完整分析：理论量化通信量和算术强度，揭示朴素 TP 在瓶颈架构下的扩展瓶颈
- **技术价值**：A 级（首个针对低秩预训练优化张量并行的工作，系统-算法协同设计，填补低秩 LLM 训练可扩展性空白，开源实现）

### 63. SONAR：去中心化学习中的拓扑与协作基准测试

- **原标题**：SONAR: Benchmarking Topology and Collaboration in Decentralized Learning
- **作者**：Joyce Yuan, Yichuan Shi, Abhishek Singh, Rishi Sharma, Ramesh Raskar, Jonas Blanc, Martin Jaggi（MIT Media Lab, Microsoft Research, EPFL）
- **日期**：2026
- **类型**：学术论文
- **来源**：MLSys 2026 口头报告
- **译文**：[works/mlsys-2026-oral-3857-translation.md](../works/mlsys-2026-oral-3857-translation.md)
- **原文**：https://mlsys.org/virtual/2026/oral/3857
- **核心创新**：
  - SONAR 框架：首个统一的拓扑感知去中心化学习评测框架（通信+拓扑管理+遥测）
  - 拓扑是一等系统变量：影响随规模和数据异质性放大，需与算法协同设计
  - 效率前沿：环形拓扑在 10% 通信开销下达到完全图 95% 准确率，稀疏结构化拓扑可匹配密集图性能
  - 协作者崩溃：首次系统性识别自适应协作故障模式（相似度选择→多样性降低→泛化退化）
  - 三角权衡：量化准确率-通信效率-隐私保护的系统级权衡关系
  - 实践指导：五项设计建议，代码与基准测试开源
- **技术价值**：A 级（去中心化学习拓扑研究的重要突破，MLSys 2026 系统顶会，填补拓扑评测框架空白）

### 64. CAKE：基于层级偏好的级联自适应KV缓存淘汰

- **原标题**：CAKE: Cascading and Adaptive KV Cache Eviction with Layer Preferences
- **作者**：Ziran Qin, Yuchen Cao, Mingbao Lin, Wen Hu, Shixuan Fan, Ke Cheng, Weiyao Lin, Jianguo Li（上海交通大学，蚂蚁集团）
- **日期**：2025-03-16（初次提交），2025-12-24（v2更新）
- **类型**：学术论文
- **来源**：arXiv:2503.12491v2
- **译文**：[works/cake-kv-cache-eviction-translation.md](../works/cake-kv-cache-eviction-translation.md)
- **原文**：https://arxiv.org/abs/2503.12491
- **代码**：https://github.com/antgroup/cakekv
- **核心创新**：
  - "切蛋糕问题"类比：将KV缓存分配视为在固定内存预算下的最优分配问题
  - 双维度层级偏好评估：空间分散度（注意力熵）+ 时间变化（注意力方差）
  - 自适应缓存分配：根据每层的注意力模式动态分配缓存大小，突破均匀分配和固定模式的局限
  - 级联内存管理：在预填充阶段逐层管理内存预算，确保峰值内存不超限
  - 容忍注意力偏移的淘汰指标：考虑token重要性随时间的持续性和变化性
  - 性能突破：仅用3.2%的KV缓存保持模型性能，128K token时实现10倍以上解码延迟加速
  - 广泛验证：5种模型（Llama2/3, Mistral, Qwen2.5, Gemma）× 2个基准（LongBench 16数据集，NeedleBench）
  - 方法通用性：与现有KV淘汰方法（StreamingLLM, H2O等）和量化技术兼容
- **技术价值**：A 级（LLM推理优化的重要突破，首次从注意力动态双维度优化KV缓存分配，理论严谨（数学证明），实验全面，代码开源）

### 65. FlashInfer: 用于大语言模型推理服务的高效且可定制的注意力引擎

- **原标题**：FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving
- **作者**：Zihao Ye, Lequn Chen, Ruihang Lai, Wuwei Lin, Yineng Zhang, Stephanie Wang, Tianqi Chen, Baris Kasikci, Vinod Grover, Arvind Krishnamurthy, Luis Ceze
- **日期**：2025-01-02（初次提交），2025-04-21（v2更新）
- **类型**：学术论文
- **来源**：arXiv:2501.01005v2 [cs.DC]
- **会议**：MLSys 2025（已接收）
- **译文**：[works/arxiv-2501-01005-translation.md](../works/arxiv-2501-01005-translation.md)
- **原文**：https://arxiv.org/abs/2501.01005
- **项目主页**：http://flashinfer.ai/
- **代码**：https://github.com/flashinfer-ai/flashinfer
- **核心创新**：
  - 统一的块稀疏格式（BSR）：将 PagedAttention、RadixAttention 等多样化 KV 缓存存储模式统一为块稀疏矩阵，支持任意块大小 $(B_r, B_c)$ 和向量级稀疏
  - 可组合格式（Composable Formats）：根据前缀共享等先验知识分解 KV 缓存，使用不同块大小的多个稀疏矩阵提升内存效率和共享内存重用
  - 可定制的注意力模板与 JIT 编译：提供 CUDA 模板和编程接口，支持用户自定义注意力变体（logits 变换、掩码、RoPE 融合等），通过 JIT 编译生成优化内核
  - 动态负载均衡调度：分离编译时瓦片大小选择与运行时调度，使用 Stream-K 风格算法适应变长序列，同时兼容 CUDAGraph 静态配置要求
  - 多种瓦片尺寸微内核：支持 ${(1,16,32,64,128) \times (32,64,128)}$ 瓦片大小，根据硬件架构（Turing 到 Hopper）和工作负载（prefill/decode）选择最优配置
  - 头组融合（Head-Group Fusion）：GQA 中将查询头与查询长度维度融合，单次共享内存加载服务整个组，提升短查询场景的 KV 缓存重用
  - 性能突破：相比 Triton 后端实现 29-69% 的逐 token 延迟降低，长上下文推理延迟降低 28-30%，并行生成加速 13-17%
  - 主流框架集成：已集成到 vLLM、SGLang、MLC-Engine 等生产级 LLM 服务系统
- **技术价值**：A 级（MLSys 2025 论文，LLM 推理服务注意力优化的系统性解决方案，从 GPU 架构到系统集成的完整技术栈，已在工业界大规模部署）

### 66. 支持 100 波长复用的并行光计算

- **原标题**：Parallel optical computing capable of 100-wavelength multiplexing
- **作者**：Xiao Yu, Ziqi Wei, Fangyuan Sha, Xinyu Wang, Yanqi Chu, Zhen Wang, Xilin Han, Hongwei Wang, Shulan Yi, Yuhu Cheng, Guangwei Hu, Peng Xie
- **日期**：2025
- **类型**：学术论文（Letter）
- **来源**：eLight (2025) 5:10
- **译文**：[works/parallel-optical-computing-100-wavelength-translation.md](../works/parallel-optical-computing-100-wavelength-translation.md)
- **原文**：https://link.springer.com/content/pdf/10.1186/s43593-025-00088-8.pdf
- **DOI**：https://doi.org/10.1186/s43593-025-00088-8
- **核心创新**：
  - 孤子微梳（soliton microcomb）多波长光源：50 GHz 重复率，>100 条梳齿线，单芯片可扩展多通道相干光源，兼容 ITU 50 GHz 网格
  - 宽带 MZI 网格架构：三角形马赫-曾德尔干涉仪（MZI）网格 + 热光相移器，SOI 平台 90 nm CMOS 兼容工艺，宽带多模干涉仪（MMI）设计
  - 波长自适应相位补偿框架：解决多波长 MZI 网格中的色散效应和制造误差，100 波长通道上矩阵一致性 >0.9
  - 100 频率并行计算演示：5×5 MZI 网格，每周期最多 2500 次 MAC 运算，谱一致性 0.902，矩阵保真度 0.861-0.907
  - 不增加芯片面积的算力提升：通过波长复用实现 100 倍（及以上）光计算能力提升，突破传统扩展瓶颈
  - 向量-矩阵乘法与矩阵-矩阵乘法：支持波长编码输入矩阵，并行光电探测，适用于神经网络线性层
- **技术价值**：A 级（光计算领域重要突破，首次实现 100 波长并行光信息处理，填补 AI 硬件基础设施技术空白，系统完整从光源到计算核心到误差校正）

### 67. 光子学迫使芯粒架构重新思考

- **原标题**：Photonics Forces A Chiplet Rethink
- **作者**：Ann Mutschler
- **日期**：2026-08-31
- **类型**：技术深度报道
- **来源**：Semiconductor Engineering
- **译文**：[works/photonics-forces-chiplet-rethink-translation.md](../works/photonics-forces-chiplet-rethink-translation.md)
- **原文**：https://semiengineering.com/photonics-forces-a-chiplet-rethink/
- **核心创新**：
  - 多物理场协同设计挑战：光子芯粒将芯片设计从放置问题转变为热、机械、电磁、光学效应双向交互的系统级问题
  - TSMC COUPE 垂直堆叠架构：电子集成电路（EIC）与光子集成电路（PIC）混合键合，铜对铜连接，功耗降低高达 85%
  - 热漂移与验证空白：硅微环 70-80 pm/°C 漂移，形式化验证电侧成熟但光侧规范缺失，假设-保证合约框架
  - 2.5D vs 3D 架构权衡：2.5D（并排放置）成熟但寄生效应限制速度，3D（垂直键合）缩短电连接至微米级，推向更高波特率
  - 协同封装光学（CPO）vs 近封装光学（NPO）：从可插拔模块演进到协同集成，封装边缘到芯片内部的渐进路径
  - 产业实践：Ayar Labs TeraPHY（8 Tbps 光带宽 + UCIe 接口）、NVIDIA Rubin/Feynman 路线图、Intel/Broadcom CPO 方案
  - 架构设计建议：从流量模式而非技术入手，UCIe 电光边界标准化，验证与热预算前置到架构阶段
- **技术价值**：A 级（光子芯粒系统级分析，涵盖 TSMC、Intel、Cadence、Siemens、Arteris 等主流厂商，填补光子集成协同设计技术空白）

### 68. 利用原子-腔相互作用提供全光学非线性的量子光学神经网络

- **原标题**：Quantum optical neural networks using atom-cavity interactions to provide all-optical nonlinearity
- **作者**：Chuanzhou Zhu, Tianyu Wang, Peter L. McMahon, Daniel Soh
- **日期**：2026-07-30
- **类型**：学术论文
- **来源**：arXiv:2511.06167v2, Physica Scripta 101, 305106 (2026)
- **译文**：[works/arxiv-2511-06167-translation.md](../works/arxiv-2511-06167-translation.md)（**部分内容翻译**：摘要 + 第II章 Setup）
- **原文**：https://arxiv.org/abs/2511.06167 · [HTML](https://arxiv.org/html/2511.06167v2)
- **DOI**：https://doi.org/10.1088/1402-4896/ae8edc
- **核心创新**：
  - 双腔量子神经元：低Q腔（弱耦合）+ 高Q腔（强耦合），通过相移器动态控制光子损耗
  - 三步非线性激活机制：光子吸收（哈密顿量驱动拉比振荡）→ 激发转移（高Q腔保持）→ 自发辐射（相位锁定）
  - 量子激活函数：$a_i^l(z_i^l) = \frac{g|z_i^l|}{\Omega_i^l(z_i^l)}|\sin[\pi t_l\Omega_i^l(z_i^l)]|$，通过调节光子吸收时长 $t_l$ 控制非线性程度
  - 时分复用架构：矩阵-向量乘法分解为向量-向量点积序列，实现扇出机制（单光子到达多神经元）
  - 超低功耗与高速潜力：光子能量范围（$10^{-19}J$），速度从传统原子-光子耦合的数十 MHz 到光子量子比特的 THz 级
  - 应用验证：MNIST 手写数字识别（>98% 准确率）、SAT-6 卫星图像分类（>97% 准确率，卷积架构）
- **技术价值**：A 级（量子光学神经网络架构创新，填补原子-腔系统 + 神经网络交叉领域技术空白，已发表同行评审期刊）

### 69. 超越峰值 TOPS/W：混合数字、模拟与神经形态计算的系统级视角

- **原标题**：Beyond Peak TOPS/W: A System-Level Perspective on Hybrid Digital, Analogue and Neuromorphic Computing
- **作者**：Eiman Kanjo, Varuna De Silva
- **日期**：2026-08-04
- **类型**：学术论文（综述）
- **来源**：arXiv:2608.03514 [cs.AR]
- **译文**：[works/hybrid-digital-analogue-neuromorphic-computing-translation.md](../works/hybrid-digital-analogue-neuromorphic-computing-translation.md)
- **原文**：https://arxiv.org/abs/2608.03514 · [HTML](https://arxiv.org/html/2608.03514v1)
- **核心创新**：
  - 混合计算定位：模拟、光子、神经形态计算作为数字基础设施内的专用引擎，而非替代品
  - 系统级评估框架：超越孤立的峰值 TOPS/W，建立多维度评估体系（任务能耗、延迟、精度、数据移动、校准开销、现场鲁棒性、可编程性、部署成本）
  - 四大范式综述：数字计算（TinyML、边缘AI）、模拟存内计算（AIMC交叉阵列、PCM/RRAM）、光子计算（MZI干涉、波长复用）、神经形态计算（SNN、事件驱动）
  - 物理非理想性建模：编程误差、电导漂移、热敏感性、转换开销、外围电路成本的系统级影响
  - 混合计算准则：工作负载兼容性、足够复用、可接受精度、端到端系统优势
- **技术价值**：S 级（硬件基础设施系统级评估框架，批判性分析评估方法论，填补仓库架构视角空白）

### 70. 多 GPU LLM 推理中 CPU 引发的性能下降特性分析

- **原标题**：Characterizing CPU-Induced Slowdowns in Multi-GPU LLM Inference
- **作者**：Euijun Chung, Yuxiao Jia, Aaron Jezghani, Hyesoon Kim
- **日期**：2026-08-27（v3）
- **类型**：学术论文
- **来源**：arXiv:2603.22774v3 [cs.AR]
- **会议**：IISWC 2026
- **译文**：[works/arxiv-2603-22774-translation.md](../works/arxiv-2603-22774-translation.md)
- **原文**：https://arxiv.org/abs/2603.22774
- **核心创新**：
  - CPU 瓶颈三大症状：延迟的 CUDA 内核启动（50-200ms）、阻塞的 GPU 间通信（NCCL all-reduce 延迟 10-15ms）、膨胀的分词开销（100K token 需 800ms）
  - 智能体工作负载放大效应：前缀缓存降低 GPU 预填充工作，但 CPU 分词负载不变，导致第 2+ 轮 TTFT 是第 1 轮的 5-7 倍
  - 反直觉发现：多 GPU 性能下降不是因为 GPU 饱和，而是 CPU 无法让 GPU 保持忙碌
  - 成本效益分析：CPU 核心成本比 GPU 低 1000 倍，增加 CPU 配置从 4 核到 16-32 核，TTFT 改进 1.47-7.11×，无需增加 GPU
  - 实验验证：8×A100, 128 核 EPYC, vLLM 0.4.2, Llama-3.1-70B/405B, TP=8/PP=8 配置
  - 缓解策略：增加 CPU 配置、CUDA Graphs（内核启动开销从 50ms 降至 5ms）、进程级分离、分词卸载（Rust 分词器快 4 倍）
- **技术价值**：A 级（IISWC 2026 会议录用，系统性能分析，填补多 GPU 推理中 CPU-GPU 协同优化空白，对智能体服务架构有直接指导价值）

### 71. Eidola：建模分布式 AI 工作负载中的多 GPU 网络通信流量

- **原标题**：Eidola: Modeling Multi-GPU Network Communication Traffic in Distributed AI Workloads
- **作者**：Ranganath Selagamsetty, Matthew Poremba, Bradford Beckmann, Joshua San Miguel, Mikko Lipasti（威斯康星大学麦迪逊分校、AMD 研究院）
- **日期**：2026-06-10
- **类型**：学术论文
- **来源**：arXiv:2606.12638 [cs.DC]
- **译文**：[works/arxiv-2606-12638-translation.md](../works/arxiv-2606-12638-translation.md)
- **原文**：https://arxiv.org/abs/2606.12638
- **核心创新**：
  - Eidola：gem5 模拟器的可扩展扩展，支持多 GPU 系统的周期级通信流量建模
  - Eidolon 抽象：轻量级 GPU 幻影模型，仅模拟流量生成所需的最小特征
  - 时间戳标注重放：使用真实应用的性能剖析数据，以周期级精度模拟点对点 GPU 写操作
  - 写跟踪表（WTT）：优先队列管理跨 GPU 写操作，支持任意时序注册
  - Setup kernel 机制：通过 GPU 伪操作在主内核前注册通信事件
  - SyncMon 案例研究：实现自旋让步同步，内存读取保持恒定（728-788 次），验证架构探索能力
  - 次线性扩展：255 个幻影 GPU 的模拟开销仅 7.3-35.9×（远低于 256× 完全模拟）
  - 融合内核支持：准确重现 GEMV+AllReduce 融合内核的性能变异性
  - 基于 AMD CDNA GPU（MI100/MI200/MI300）和 xGMI 互连建模
- **技术价值**：A 级（填补多 GPU 周期级模拟工具空白，时间戳重放新范式，可扩展至数百 GPU，对分布式训练基础设施研究有重要价值）

### 72. OpenAI 让模型自我优化，GPT-5.6 价格降低 80%

- **原标题**：OpenAI Cut GPT-5.6 Prices 80% by Having the Model Optimize Itself
- **作者**：Luis Chavez-Mattos（产品总监）
- **日期**：2026-07-31
- **类型**：技术博客
- **来源**：MindStudio Blog
- **译文**：[works/openai-gpt56-recursive-self-improvement-translation.md](../works/openai-gpt56-recursive-self-improvement-translation.md)
- **原文**：https://www.mindstudio.ai/blog/gpt-5-6-price-cuts-recursive-self-improvement
- **核心创新**：
  - 递归自我改进实践：GPT-5.6 Soul 在 Codex 框架下优化自身推理基础设施
  - GPU 内核重写：服务成本降低 20%，模型直接理解底层计算架构并改进执行效率
  - 推测解码增强：token 生成效率提升 15%，优化小模型草稿-大模型验证流水线
  - 路由启发式改进：优化请求分发与负载均衡策略
  - 价格调整：Luna 降价 80%（$0.20/$1.20 per M tokens），Terra 降价 20%（$2/$12 per M tokens）
  - 成本效益分析：每任务成本比每 token 价格更重要，Luna Max 约 6 美分/任务 vs 竞品 26 美分-1.80 美元
  - 竞争格局影响：领先实验室可形成"训练旗舰模型 → 自优化压缩 → 产生收入 → 再投资"的正反馈循环
- **技术价值**：A 级（AI 模型参与自身基础设施优化的实际案例，展示工作中的自我改进循环，对行业竞争格局有重要启示）

### 73. 利用封装内光学和高带宽内存扩展路由器

- **原标题**：Scaling Routers with In-Package Optics and High-Bandwidth Memories
- **作者**：Isaac Keslassy, Ilay Yavlovich, Jose Yallouz, Tzu-Chien Hsueh, Yeshaiahu Fainman, Bill Lin（Technion, UC Berkeley, UC San Diego）
- **日期**：2026-02-11
- **类型**：学术论文
- **来源**：arXiv:2602.10505 [cs.NI]
- **译文**：[works/arxiv-2602-10505-translation.md](../works/arxiv-2602-10505-translation.md)
- **原文**：https://arxiv.org/abs/2602.10505 · [HTML](https://arxiv.org/html/2602.10505v1)
- **核心创新**：
  - 封装路由器（Router-in-a-Package）：利用 HBM、小芯片和封装内光学实现单封装 Petabit/s 级路由器
  - 分裂并行交换（SPS）：被动空间分裂入光纤到多个独立交换机，避免多次光-电-光转换，单次 OEO 转换架构
  - HBM 交换机：利用 HBM4 堆栈（64GB 容量、20.48 Tb/s 带宽）实现共享内存交换机
  - 并行帧交织（PFI）：数据包聚合成帧 + 循环交织内存存储体访问 + 循环交叉开关，峰值 HBM 利用率
  - 性能指标：1.31 Pb/s 总 I/O（16 光纤带 × 64 光纤 × 16 波长 × 40 Gb/s），每单位面积容量提升 1-2 个数量级
  - AI 工作负载验证：跨数据中心 AI 训练流量评估，流水线并行（512 GPU/DC × 8 DC），数据包丢失率 < 0.35%
  - CAIDA 骨干流量测试：真实 100 Gbps 骨干链路跟踪，丢失率 < 0.008%
- **技术价值**：A 级（数据中心网络基础设施创新，针对 AI 训练工作负载优化，HBM + 光学封装的路由器架构新范式，对大规模分布式训练有重要价值）

---

### 74. 大语言模型推理硬件的挑战与研究方向

- **原标题**：Challenges and Research Directions for Large Language Model Inference Hardware
- **作者**：Xiaoyu Ma, David Patterson（Google）
- **日期**：2026-01-08
- **类型**：学术论文
- **来源**：arXiv:2601.05047 [cs.AR]
- **译文**：[works/arxiv-2601-05047-translation.md](../works/arxiv-2601-05047-translation.md)
- **原文**：https://arxiv.org/abs/2601.05047 · [PDF](https://arxiv.org/pdf/2601.05047)
- **核心创新**：
  - 系统分析 LLM 推理与训练的本质差异：自回归解码阶段使推理成为内存受限而非计算受限
  - 识别两大硬件瓶颈：内存墙（HBM 带宽增长 17× vs FLOPS 增长 80×）和互连延迟
  - 新兴趋势挑战：MoE（256 专家）、推理模型、多模态、长上下文、RAG 对硬件需求加剧
  - 四大研究方向：
    1. 高带宽闪存（HBF）：10 倍容量 + HBM 级带宽，解决内存容量-成本困境
    2. 近存计算（PNM）：计算靠近存储，突破内存带宽墙
    3. 3D 内存-逻辑堆叠：硅通孔（TSV）垂直集成，HBM 基础芯片上计算
    4. 低延迟互连：减少芯片间通信开销，网内处理、高连接度拓扑
  - GPU/TPU 推理低效性分析：当前加速器为训练设计，解码阶段效率低
  - 数据中心与移动设备场景对比：HBM 不适用移动端，LPDDR + UFS 组合
- **技术价值**：S 级（图灵奖得主 David Patterson 领衔，LLM 推理硬件体系结构权威分析，为未来 5-10 年研究方向定调）

### 75. 基于直接检测的短距离光互连性能优化

- **原标题**：Performance Optimization of Short Reach Optical Interconnects based on Direct Detection
- **作者**：Luca Potì, Stella Civelli, Marco Secondini, Li Zhang, Dario Cellini, Asfand Nizamani, Ramin Solaimani, Lorenzo De Marinis, Mareli Rodigheri, Pantea Nadimi Goki, Muhammad A. Naz, Giampiero Contestabile, Enrico Forestieri, Fabio Cavaliere
- **日期**：2026-08-28
- **类型**：学术论文
- **来源**：arXiv:2608.28129 [physics.optics]
- **译文**：[works/arxiv-2608-28129-translation.md](../works/arxiv-2608-28129-translation.md)
- **原文**：https://arxiv.org/abs/2608.28129 · [HTML](https://arxiv.org/html/2608.28129v1)
- **核心创新**：
  - 提出短距离光互连的统一优化框架：数字代理建模 + 接收端 DSP 优化 + 端到端收发器学习
  - 系统比较多种优化方法：线性均衡、查找表（LUT）、决策树、神经网络、Transformer
  - 决策树方法：以极低硬件成本（<100 Mbit 内存）获得 0.5-1 dB 性能提升
  - 端到端 Transformer：提供高达 6 dB 增益，展示联合收发器优化的巨大潜力
  - 可微分物理建模：DAC/ADC、马赫-曾德尔调制器、光电探测器等器件的可微分模型
  - 硬件复杂度分析：门等效（GE）计算、内存需求、计算开销的系统评估
  - 完整实验验证：40 Gb/s 10 km 链路，仿真与实验室结果高度吻合（实现损失约 1 dB）
  - 针对 AI 数据中心：支持每通道 400+ Gb/s 互连，满足大规模 AI 基础设施需求
- **技术价值**：A 级（光互连优化统一框架，机器学习在硬件优化中的系统应用，理论+实验完整，工程实用性强）

### 76. 神经形态架构作为计算神经科学的数值求解器

- **原标题**：Neuromorphic architectures as numerical solvers for computational neuroscience
- **作者**：Jakob Jordan, Ole Richter, Congyang Li, Mihai A. Petrovici, Rajit Manohar
- **日期**：2026-08-28
- **类型**：学术论文
- **来源**：arXiv:2608.28387 [cs.AR]
- **译文**：[works/neuromorphic-architectures-numerical-solvers-translation.md](../works/neuromorphic-architectures-numerical-solvers-translation.md)
- **原文**：https://arxiv.org/abs/2608.28387 · [HTML](https://arxiv.org/html/2608.28387v1)
- **核心创新**：
  - 无脉冲神经形态系统：将神经形态架构从脉冲神经网络扩展到连续耦合神经元模型，提出"无脉冲"计算范式
  - 多比特数据包通信：证明在分组交换网络中，多比特数据包比脉冲编码（速率码/延迟码/相位码）更高效，每秒突触操作减少 5 倍
  - 高阶 ODE 求解器优势：相比前向欧拉（一阶），三阶 Ralston 方法在固定误差下函数求值减少 100 倍以上，通信频率降低 60 倍（2 MHz → 30 kHz）
  - 有限精度权衡分析：推导最优步长公式，证明高阶方法在算术精度限制下仍保持优势（$c < 0.135$ 时）
  - NeuroScale 案例研究：混合精度定点运算（Q8.24 状态 + Q4.18 通信），后端标注仿真验证理论预测，能耗和延迟实际降低
  - 龙格-库塔方法对比：RK1/RK2/RK3 在泄漏积分器递归网络上的精度-工作量分析，玩具模型精确解验证
  - 分布式 ODE 求解器视角：将神经形态系统重新定义为分布式微分方程求解器，超越传统脉冲计算范式
- **技术价值**：A 级（神经形态计算新范式，系统性理论分析 + 硬件验证，填补连续模型加速空白，耶鲁大学等权威机构）

### 77. 超越期待：RVV 1.0 在 HPC 中的真实性能基准测试

- **原标题**：Great Expectations: Benchmarking the Real-World Performance of RVV 1.0 in HPC
- **作者**：Stepan Nassyr, Prateek Chawla, Daniel Seibel, Jayesh Badwaik, Kaveh Haghighi Mood, Andreas Herten（于利希超级计算中心）
- **日期**：2026-08-28
- **类型**：学术论文
- **来源**：arXiv:2608.28097 [cs.DC]
- **译文**：[works/arxiv-2608-28097-translation.md](../works/arxiv-2608-28097-translation.md)
- **原文**：https://arxiv.org/abs/2608.28097 · [HTML](https://arxiv.org/html/2608.28097v1)
- **核心创新**：
  - 首次系统评测商用 RVV 1.0 硬件：SiFive X280（Tenstorrent Blackhole）、SpacemiT X60/X100/A100（K1/K3）、T-Head C920v2（Sophon SG2044）
  - 向量长度无关（VLA）编程模型验证：RVV 与 ARM SVE2 的实际性能对比，NVIDIA Grace 作为参考基线
  - 全面基准测试套件：FMA 吞吐量、STREAM 内存带宽、BLAS、FFTW、HPL、HPCG，覆盖计算与内存层次
  - 端口竞争问题揭示：SpacemiT A100 在 1:1 FMA/load 比例下仅达 7% 峰值，VFPU 与 VLSU 资源冲突严重
  - GEMM 性能亮点：SpacemiT X100 达 75.8% 峰值效率（FP64），A100 达 80%，展现 RISC-V 竞争力
  - 内存带宽瓶颈：多数平台未达理论带宽，Sophon SG2044 某些消息大小下降 75%，Grace 持续 150+ GB/s
  - 微架构差异分析：类 SIMD 设计（X60/X100/C920v2）vs 向量单元设计（X280/A100），VLEN/DLEN 配置对性能的影响
  - RISC-V vs ARM 差距：Grace 绝对性能领先，但 X100/A100 效率具有竞争力，显示微架构优势与扩展潜力
- **技术价值**：A 级（填补 RISC-V HPC 硬件评测空白，首次商用 RVV 1.0 芯片系统性能分析，揭示关键微架构瓶颈，为 RISC-V 生态发展提供基准数据）

### 78. 为 AI 时代设计下一代异步分布式 GPU 架构

- **原标题**：Architecting the Next Generation of Asynchronous, Distributed GPUs for the AI Era
- **作者**：Junrui Pan, Weili An, Cesar Avalos Baddouh, Ni Kang, Christin David Bose, Aaron Barnes, Ahmad Alawneh, Fangjia Shen, Yechen Liu, Anusuya Nallathambi, Atthin Chandrashekar, Timothy G. Rogers（普渡大学）
- **日期**：2026-08-23
- **类型**：学术论文
- **来源**：arXiv:2608.22602 [cs.AR]
- **译文**：[works/arxiv-2608-22602-translation.md](../works/arxiv-2608-22602-translation.md)
- **原文**：https://arxiv.org/abs/2608.22602
- **核心创新**：
  - Accel-Sim 2.0：首个支持 Hopper 和 Blackwell 架构的开源周期级 GPU 仿真框架，H100 上达到 99% Pearson 相关系数和 13.5% 平均绝对周期误差
  - GPUVision 分析工具：基于 CUPTI 的微架构时间序列指标采集，实现周期级硬件与仿真对比
  - L2 带宽扩展分析：单 CTA 簇最高获得 2.64× 加速，揭示 TMA 多播消除带宽瓶颈的机制
  - 异步同步开销评估：mbarrier 轮询机制的性能权衡，证明当代 GPU 设计有效掩盖同步开销
  - Chiplet NUMA 效应量化：图分析工作负载降级 23%（MST）、ResNet-50 降级 20.7%，但 LLM 预填充基本不受影响
  - 多 GPU 扩展瓶颈：DLRM UVA 预取受占用率限制，揭示未来架构需解耦预取深度与核内资源
  - 跨三代架构验证：34,000+ 内核实例在 Ampere/Hopper/Blackwell 上的严格验证
- **技术价值**：S 级（首个支持当代 AI 工作负载的周期级 GPU 仿真器，系统性量化异步开销、chiplet NUMA 和多 GPU 瓶颈，为未来 GPU 架构设计提供不可替代的工具和洞察，填补仓库 GPU 微架构仿真空白）

### 79. 超快前沿推理：Cerebras 在 Hot Chips 2026 的深度技术解析

- **原标题**：Ultrafast Frontier Inference: Cerebras Deep Dive at Hot Chips 2026
- **作者**：Jessica Liu
- **日期**：2026-08-27
- **类型**：技术博客
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-hotchips-2026-ultrafast-inference-translation.md](../works/cerebras-hotchips-2026-ultrafast-inference-translation.md)
- **原文**：https://www.cerebras.ai/blog/ultrafast-frontier-inference-cerebras-deep-dive-at-hot-chips-2026
- **核心创新**：
  - CS-4 系统架构深度披露：供电系统（AC/DC 转换器距晶圆 0.5mm vs GPU 的 50mm，100倍距离优势）、模块化计算背包、散热系统集成
  - Nexus 机架级平台：支持三个 WSE 的可复用平台，模块化供电/散热/I/O 架构实现独立演进
  - 电源工程细节：277V AC 输入、54.5V DC 输出、30 个电源模块、支持 5+1/4+1/3+1/4+2 馈电冗余配置
  - 架构对比优势：单个 WSE-3T 提供 53.5 PB/s 晶圆互连带宽 vs NVIDIA Rubin NVL72 机架 260 TB/s（200倍优势），无需 5,000 根线缆
  - CS-5 技术路线图（2027）：每用户每秒 10,000 输出 token（中小模型）、5,000 tokens/s（前沿模型）、每兆瓦 300万 tokens/s
  - CS-6 愿景（3D 集成）：晶圆级 SRAM + 3D 堆叠 DRAM，支持 50 万亿参数模型，在小一个数量级的系统占地中实现超快推理
  - 核心间通信在晶圆内完成，减少延迟、功耗、硬件成本和潜在故障点
- **技术价值**：A+ 级（Hot Chips 2026 会议配套深度技术解读，首次公开 CS-4 系统级工程实现细节和多代产品路线图，代表 wafer-scale 计算架构的最新进展，填补仓库非传统 AI 硬件架构视角）

### 80. 光子时域处理器中的人工智能

- **原标题**：Artificial Intelligence in a Photonic Temporal Processor
- **作者**：Youlve Chen, Jinlong Xiang, Yimin Hu, Yuchen Yin, Chaojun Xu, Zhengshun Lei, Xin Wang, Yufeng Zhang, Yixiao Zhu, Qunbi Zhuge, Junwen Zhang, Wei Chu, Tao Lin, Yikai Su, Zhipei Sun, Xuhan Guo
- **日期**：2026-08-29
- **类型**：学术论文
- **来源**：arXiv:2608.29469 [physics.optics]
- **译文**：[works/arxiv-2608-29469-translation.md](../works/arxiv-2608-29469-translation.md)
- **原文**：https://arxiv.org/abs/2608.29469
- **核心创新**：
  - 时域衍射神经网络（TDNN）：将光学计算从空间域转移到时域，解耦计算维度与硬件维度
  - 时间透镜技术：60 GHz 带宽 IQ 调制器，15 ns 时间孔径，实现实时光学傅里叶变换
  - 时频编码张量处理：单光学 I/O 端口实现高达 35×35 矩阵-向量乘法和 11×11 矩阵-矩阵乘法
  - 光学反馈架构：可编程多层网络，支持原位训练，网络层数、神经元数量和突触连接完全可编程
  - 性能指标：500 TOPS 吞吐量，266.1 TOPS/W 能效，4000 个可编程光子神经元，约 1000 输入维度
  - 全模拟生成流程：潜变量直接从放大自发辐射（ASE）提取，无数字采样或电子调制
  - 高帧率视频生成：50×50 像素分辨率下帧率超过 40 MHz，500×500 高分辨率彩色图像生成
  - 空时对偶性应用：时域掩模、色散传播、薄膜铌酸锂（TFLN）调制器
- **技术价值**：A 级（光子计算架构重要创新，首次系统性实现时域光学神经网络，展示从张量处理到生成任务的完整能力，为光子 AI 加速器提供新范式）

### 81. Beacon: 基于 LLM 多智能体驱动的异构多芯粒深度学习加速器硬件设计空间探索

- **原标题**：Beacon: LLM Multi-Agent Driven Hardware Design Space Exploration for Heterogeneous Multi-Chiplet Deep Learning Accelerators
- **作者**：Boyu Li, Zongwei Zhu, Qianyue Cao, Xi Li, Xuehai Zhou
- **日期**：2026-08-31
- **类型**：学术论文
- **来源**：arXiv:2608.30932 [cs.AR]
- **译文**：[works/arxiv-2608-30932-translation.md](../works/arxiv-2608-30932-translation.md)
- **原文**：https://arxiv.org/abs/2608.30932
- **代码**：https://anonymous.4open.science/r/Beacon-42BC/
- **核心创新**：
  - 报告驱动的 LLM 智能体范式：利用模拟器生成的详细报告（执行时间线、资源利用率、内存访问、通信行为）显式识别瓶颈和根因，而非仅依赖最终标量指标
  - 层次化智能体协作：模型级瓶颈定位（Localization Agent）→ 层级根因诊断（Diagnosis Agent）→ 架构级候选生成（Generation Agent）
  - 分析工具箱（Analysis Toolbox）：四类工具（搜索上下文、全局分析、层级分析、硬件分析）提供结构化证据访问，避免直接解析原始报告
  - RAG 记忆：瓶颈状态描述（BSD）+ 硬件状态双通道检索，积累历史搜索经验指导解决方案生成
  - ReAct 风格交互：智能体在推理与工具调用间交替，每步决策可追溯到显式硬件证据
  - 评估器适配器：统一抽象层隔离底层评估器，支持硬件候选归一化和报告标准化
  - 性能突破：在相同有限迭代预算下（100 次评估），相比随机搜索、贝叶斯优化和强化学习，将复合延迟-能耗-成本目标降低 25.1%–93.5%
  - 三个计算规模验证：64 TOPS（GPT3-7B）、512 TOPS（GPT3-13B）、2048 TOPS（LLaMA3-70B）
  - 多 LLM 后端支持：DeepSeek-V4-Pro（最具成本效益）、Gemini-3.1-Pro（最佳搜索质量）、GPT-5.5、Claude-Opus-4.8
- **技术价值**：A 级（将 LLM 多智能体应用于硬件设计空间探索，填补架构级组合优化空白，报告驱动方法相比黑盒优化有本质提升，实验充分，代码开源）

### 82. 如何为 AI 推理精准规划 GPU 容量并优化 TCO

- **原标题**：How to Size GPUs for AI Inference and TCO Without Overspending
- **作者**：Elizabeth Goodman
- **日期**：2026-09-01
- **类型**：技术博客
- **来源**：NVIDIA Technical Blog
- **译文**：[works/nvidia-gpu-sizing-inference-tco-translation.md](../works/nvidia-gpu-sizing-inference-tco-translation.md)
- **原文**：https://developer.nvidia.com/blog/how-to-size-gpus-for-ai-inference-and-tco-without-overspending/
- **核心创新**：
  - 系统化容量规划框架：从用例分析到 GPU 选型的 8 个关键维度（模型选择、DAU、并发量、ISL/OSL、缓存命中率、延迟指标、请求量、合同期限）
  - 核心与弹性（Core-and-Flex）模型：本地/预留容量作为基线 + 云端弹性处理激增，平衡资本支出（capex）和运营支出（opex）
  - 4 个垂直行业场景案例：金融服务（客户经理 Copilot）、生命科学（药物发现 AI Agent）、媒体营销（实时内容生成）、技术咨询（大规模翻译平台），每个场景包含 TTFT、并发、精度、模型类型、显存配置的完整建议
  - 模型优化技术实践：量化（PTQ 实现 43.5% 显存减少，FP16→FP8）、剪枝（深度 vs 宽度剪枝对比，30% 速度提升）、知识蒸馏（Qwen3-8B→6B）
  - NVIDIA ModelOpt 和 NeMo 代码示例：可执行的 Python 量化代码和 Bash 剪枝蒸馏脚本
  - Right-sizing 原则：容量过剩导致利用率下降和成本上升，容量不足限制吞吐量和延迟，精准匹配工作负载需求
  - TCO 优化杠杆：量化（无需重训，快速见效）→ 剪枝（移除冗余组件）→ 蒸馏（大模型能力迁移到小模型）
- **技术价值**：A 级（系统化的 GPU 推理容量规划与 TCO 优化方法论，填补推理基础设施规划实践指南空白，结合完整决策框架、垂直场景案例和可执行代码，补充仓库在成本优化和容量规划视角的认知空白）

### 83. GRKV：面向长上下文大语言模型的无训练全局回归 KV 缓存压缩

- **原标题**：GRKV: Global Regression for Training-Free KV Cache Compression in Long-Context LLMs
- **作者**：Junjie Peng, You Wu, Haoyi Wu, Jialong Han, Xiaohua Xie, Kewei Tu, Jianhuang Lai
- **日期**：2026-05-29（初版）, 2026-08-31（v2）
- **类型**：学术论文
- **来源**：arXiv:2605.31105v2 [cs.CL]
- **译文**：[works/arxiv-2605-31105-translation.md](../works/arxiv-2605-31105-translation.md)
- **原文**：https://arxiv.org/abs/2605.31105
- **代码**：https://github.com/pjunjie/GRKV
- **核心创新**：
  - 全局回归合并方法：首个针对 span-based KV 缓存驱逐策略设计的全局合并方法，通过岭回归直接最小化压缩缓存与完整缓存的注意力输出差异
  - 解决过度合并问题：现有局部启发式方法将大量驱逐 token 集中合并到少数边界载体（16-21% 的载体承担 39-49% 的合并任务，负载 3.09-4.53 倍），GRKV 将信息分散到所有保留 token
  - 交替优化算法：先固定键更新值（闭式解 + Woodbury 恒等式降低复杂度从 c×c 到 m×m），再固定值更新键（线性化 + 共轭梯度法）
  - 代理查询窗口：使用提示末尾查询窗口作为未来查询的稳定代理，跨窗口注意力输出一致性验证
  - 无需训练 + 即插即用：与 SnapKV、PyramidKV 等现代驱逐方法兼容，引入极小开销（TTFT 增加 8.7-15.2%，解码延迟变化 <4%）
  - 实验充分：29 个任务（16 LongBench + 13 RULER），6 个基线对比，唯一改善整体性能的合并方法
- **技术价值**：A 级（针对长上下文 LLM 内存瓶颈的创新解决方案，理论基础扎实，首次系统分析 span-based retention 与合并方法的匹配问题，填补仓库 KV 缓存合并方法空白）

### 84. OmniTable：面向 PB 级 LLM 数据策展与探索的统一宽表系统

- **原标题**：OmniTable: A Unified Wide-Table System for Petabyte-Scale LLM Data Curation and Exploration
- **作者**：Yuzhuo Fu, Xiangchun Wang, Chao Huang, Liyi Wang, Binwei Zeng, Yuhan Wang, Taotao Nie, Dongke Hu, Wang Hong, Jiayi Wang, Wenwen Cui, Zhuyan Zhou, Yushun Guo, Yuhan Xing, Jiaxin Lian, Peng Lin, Qing Cui, Wenhui Shi（AntGroup 蚂蚁集团）
- **日期**：2026
- **类型**：学术论文
- **来源**：PVLDB 19(12): 4276-4289, 2026
- **译文**：[works/vldb-vol19-p4276-fu-translation.md](../works/vldb-vol19-p4276-fu-translation.md)
- **原文**：https://www.vldb.org/pvldb/vol19/p4276-fu.pdf
- **DOI**：10.14778/3827998.3828032
- **核心创新**：
  - 逻辑统一、物理分离架构：单一逻辑宽表视图下整合多源异构数据和数千个派生特征，通过目录服务实现逻辑-物理映射，支持自治的行拆分、列拆分、物化视图优化
  - 声明式特征生命周期管理：用户声明 UDF 计算逻辑，系统自动依赖解析、执行计划生成、算子融合、血缘追踪，以"声明-执行"范式取代手动流水线编排
  - 自适应执行引擎 + 自治治理：异构计算路由（CPU/GPU）、自适应调优、UDF 级容错、后台存储布局优化（小文件压实、行/列动态拆分）
  - 混合加速探索：全局 ID 索引（秒级点查）+ 透明 OLAP 下推（聚合查询）+ 后台物化视图（JOIN 消除，20+ TB/小时过滤导出）
  - 生产级验证：管理 35+ PB 训练数据（web、code、PDF、SFT），策展周期从约 14 天降至约 2.5 天（5.6 倍提升），手动步骤减少 73%
  - 完整系统设计：5 层服务架构（目录、摄取、特征引擎、探索、自治治理）+ 算法伪代码 + 消融实验
- **技术价值**：A 级（首个面向 PB 级 LLM 数据策展的统一宽表系统，VLDB 2026 顶会论文，填补仓库 LLM 数据工程基础设施空白，工业实践标杆）

### 85. 比 Flash 更快：利用注意力稀疏性实现高效长上下文解码

- **原标题**：Faster Than Flash: Exploiting Attention Sparsity for Efficient Long-Context Decoding
- **作者**：Zhigeng Liu, Zhiyuan Ning, Ruixiao Li, Xiaoran Liu, Yuerong Song, Min Zhang, Ziwei He, Xipeng Qiu
- **日期**：2026-08-31
- **类型**：学术论文
- **来源**：arXiv:2609.00097v1 [cs.LG]
- **译文**：[works/arxiv-2609-00097-translation.md](../works/arxiv-2609-00097-translation.md)
- **原文**：https://arxiv.org/abs/2609.00097
- **代码**：https://github.com/qluoluo/faster-flash-decoding
- **核心创新**：
  - FFD 框架：硬件-算法协同设计突破长上下文解码内存墙，融合选择器-计算器内核，复用量化扫描结果
  - 内容感知扫描：2 比特量化 K 缓存 + 8 比特残差，无需额外元数据，高保真重要性估计
  - Top-δ 选择策略：基于相对阈值（δ）动态过滤注意力块，分布自适应稀疏性无需全局同步，δ=5 对应 e^-5≈0.67% 概率质量阈值
  - 伪最大值估计：仅用 sink tokens 和局部上下文估计全局最大值，避免全局规约瓶颈
  - 系统优化：Triton 融合内核 + 动态 CUDA Graph（block-wise JIT capture），99% 步骤在图内执行
  - 训练无关 + 即插即用：无需重训练，与现有模型直接兼容
- **实验验证**：
  - 内核效率：256K 上下文 11.6× 峰值加速（RTX 4090），平均 7.33×（δ=5）和 6.18×（δ=7）
  - 端到端吞吐：RTX 4090 上 2.37× 提升（16K），H100 上 1.96× 提升，优于 Quest/KIVI/Twilight
  - 下游性能：RULER（32K）平均 89.4（δ=7，接近稠密基线 90.6），LongBench 平均 26.35（最佳）
  - 高稀疏性：平均 82%（δ=5）和 73%（δ=7）稀疏度，无精度损失
  - 跨架构泛化：Qwen2.5-7B 上 RULER 85.90 / LongBench 30.11，优于所有基线
- **技术价值**：A+ 级（长上下文推理优化重要突破，理论创新 + 系统实现 + 充分实验，填补仓库解码阶段稀疏注意力优化空白，FlashAttention 之后的关键进展）

### 86. DynaNDE: 面向批处理 MoE 推理的动态近数据专家调度

- **原标题**：DynaNDE: Dynamic Near-Data Expert Scheduling for Batched MoE Inference
- **作者**：Xiaoyang Lu, Belthangady Akash Vi Narayana Pai, Xian-He Sun
- **日期**：2026-08-31
- **类型**：学术论文
- **来源**：arXiv:2609.00407 [cs.AR]
- **译文**：[works/arxiv-2609-00407-translation.md](../works/arxiv-2609-00407-translation.md)
- **原文**：https://arxiv.org/abs/2609.00407
- **核心创新**：
  - 动态近数据专家调度框架：针对 NPU-NDP 异构系统的 MoE 推理优化，通过分析性能模型指导运行时调度决策
  - 统一分析性能模型：量化捕获硬件异构性、数据移动成本（PMove vs AMove）、通信-计算重叠，建模三阶段协同执行流程
  - 复用感知调度算法：基于性能模型的 per-layer 专家分配，考虑专家级并发（prefill 数百请求 vs decoding 几个请求）和时序复用（NPU 内存缓存）
  - 前缀扫描优化：复用感知评分 + 候选配置迭代评估，线性时间复杂度实现低开销在线调度
  - 显著性能提升：相比 MoNDE（最先进的 NPU-NDP MoE 框架），在 Switch-Base、FLAME-MoE、DeepSeek 三个模型上实现 prefill 平均 2.6× 和 decoding 平均 2.2× 加速比
  - 系统鲁棒性：在不同批大小（16-64）、缓存配置（5%-15%）和替换策略（LFU/LRU/ARC）下均优于基线
- **技术价值**：A 级（MoE 推理系统优化，异构调度新方法）

### 87. Transformer 在 FPGA 平台推理部署的最新进展：综述

- **原标题**：Recent Developments in Transformer Inference Deployment on FPGA Platforms: A Survey
- **作者**：Arjan Blankestijn, Uraz Odyurt, Amirreza Yousefzadeh
- **日期**：2026-09-01
- **类型**：学术综述论文
- **来源**：arXiv:2609.01212 [cs.LG]
- **译文**：[works/arxiv-2609-01212-translation.md](../works/arxiv-2609-01212-translation.md)
- **原文**：https://arxiv.org/abs/2609.01212 · [HTML](https://arxiv.org/html/2609.01212v1)
- **核心创新**：
  - 系统性文献综述：系统化方法收集并筛选 2024-2025 年间的 411 篇文献，最终分析 57 篇高相关度研究
  - 技术分类体系：提取实现（Implementation）与优化（Optimisation）两大维度的完整分类树（图 4），涵盖存储策略、工具链、模型压缩、IP 设计
  - 存储策略分析：片上 vs 片外存储的资源消耗与性能对比（表 3），权重缓冲与动态加载的实现细节
  - 工具链对比：RTL vs HLS 设计层次的性能与开发效率权衡（表 4-5），框架生态系统分析
  - 模型压缩技术：8 种量化方法（8-bit、混合精度、二值、AWQ、Hessian 驱动等）详解，剪枝策略（动态稀疏、N:M 稀疏性）
  - IP 设计优化：处理单元架构、SoftMax 优化、流水线设计、指令集架构（表 6-8）
  - 性能指标分析：吞吐量、能效（GOPS/W）的帕累托前沿分析（图 9），ViT vs LLM 的不同瓶颈
  - ViT vs LLM 差异化：ViT 受注意力计算复杂度限制（二次复杂度），LLM 受内存容量和带宽主导（KV 缓存开销）
- **技术价值**：S 级（填补仓库 FPGA 硬件加速专题空白，系统化方法论 + 完整技术分类 + 性能数据汇总，为 Transformer 硬件部署提供权威参考）

### 88. Hot Chips 2026：SN50 RDU 大规模数据流架构

- **原标题**：Hot Chips 2026: SN50 RDU Dataflow at Scale
- **作者**：Raghu Prabhakar（SambaNova 首席架构师）
- **日期**：2026-09-02
- **类型**：技术博客 / 会议演讲总结
- **来源**：SambaNova 官方博客
- **译文**：[works/sambanova-hot-chips-2026-dataflow-translation.md](../works/sambanova-hot-chips-2026-dataflow-translation.md)
- **原文**：https://sambanova.ai/blog/hot-chips-2026-dataflow-at-scale
- **核心创新**：
  - MBU 指标体系：模型带宽利用率（Model Bandwidth Utilization）作为推理速度的系统级度量，连接峰值带宽与实际 token 生成速度
  - 智能体推理瓶颈：分析六种前沿模型，解码占推理时间 75%-97%，DeepSeek-V3 高达 97%
  - 数据流执行模型：432 MB 片上 SRAM + 瓦片网格（tiled mesh）+ 持久解码器执行 + 算子融合，保持数据流动避免 HBM 往返
  - 三层网络拓扑：节点内全连接（7×800G）+ 节点间纵向扩展（2×800G）+ 跨域横向扩展（1×400G RoCEv2），总带宽 2 TB/s 每 RDU
  - 张量并行 vs 专家并行：片上实测张量并行 GEMM 在 32 路达 70% TFLOPs 利用率并完全重叠通信，专家并行 64 路配置 70% 带宽用于加载 expert
  - 扩展性验证：DeepSeek-R1 建模显示 64→256 RDU 时单用户速度 200→500 TPS，MBU 保持 44%-51%
  - 混合架构实证：RAISE Summit 2026 实测 4×H200 GPU（prefill）+ 16×SN50 RDU（decode）在 MiniMax M2.7 达 763 输出 TPS
- **技术价值**：A 级（填补 SambaNova/数据流架构盲区，系统级 MBU 指标 + 完整架构方案 + 扩展性数据，Hot Chips 2026 一手材料）

### 89. 通过高基数光子互联扩展推理 Prefill 阶段

- **原标题**：Scaling Inference Prefill with High-Radix Photonic Interconnects
- **作者**：Arulselvan Madhavan, Peter Carson, Taylor Groves, Thomas Graham
- **日期**：2026-09-01
- **类型**：学术论文
- **来源**：arXiv:2609.01821 [cs.DC]
- **译文**：[works/arxiv-2609-01821-translation.md](../works/arxiv-2609-01821-translation.md)
- **原文**：https://arxiv.org/abs/2609.01821 · [HTML](https://arxiv.org/html/2609.01821v1)
- **核心创新**：
  - 3D 光子互联量化分析：针对 AI 推理 prefill 阶段，系统量化 3D 集成光子互联相比铜基互联的性能优势
  - 多场景实验验证：三种 MoE 模型（21B/42B/201B 激活参数）× 四种硬件平台（B200/B300/Rubin/R4）× 四种上下文长度（1K-1M tokens）
  - 显著延迟改进：在高负载大批量场景下实现 2.1-3.2× 延迟改进，通信受限配置下达 2.8-5.8× 改进
  - 物理约束分析：深入剖析铜基互联的芯片边缘约束（Shoreline Constraint）和距离-能量权衡（Reach-Energy Tradeoff）
  - Scale-up 扩展能力：3D 光子互联支持 1152 GPU 的 scale-up 集群（vs 电气系统的 72 GPU 限制），4× 单 GPU 带宽（>64 Tb/s vs 14.4 Tb/s）
  - 通信/计算平衡：揭示不同场景下的性能瓶颈转换点，计算受限 vs 通信受限配置的差异化收益
  - 路线图级硬件建模：基于 MLIR/XLA 建模 NVIDIA Rubin、R4 等路线图级硬件，前瞻性分析
- **技术价值**：A 级（光子互联系统级量化分析标杆，填补仓库光子互联方向空白，AI 推理基础设施演进重要参考）

### 90. 基于新型非易失性存储器的片上训练架构：通过双极权重分布缓解非理想特性

- **原标题**：An Emerging NVM-Based On-Chip Training Architecture with Non-Ideality Mitigation Through Bipolar Weight Distributions
- **作者**：Peng Dang, Youna Huang, Yintao He, Huawei Li
- **日期**：2026-09-01
- **类型**：学术论文
- **来源**：arXiv:2609.01948 [cs.AR]
- **译文**：[works/arxiv-2609-01948-translation.md](../works/arxiv-2609-01948-translation.md)
- **原文**：https://arxiv.org/abs/2609.01948 · [HTML](https://arxiv.org/html/2609.01948v1)
- **核心创新**：
  - NAT 算法（非理想特性规避训练）：首次提出针对 eNVM 器件非理想特性定制的训练算法，通过正则化项 $\mathcal{L}_{\text{mag}}=\sum_{j}||w_{j}|-1|_{p}$ 引导权重向±1收敛，规避器件非线性、C2C/D2D 变化最严重的中间电导区域
  - 双极权重分布物理优势：权重收敛到高/低阻态（HRS/LRS）时，映射误差接近零、保持特性最佳、编程敏感度最低、写入能耗更低
  - NOVA 架构（非理想特性优化 eNVM 加速器）：完整端到端片上训练架构，通过传输门实现可配置数据流切换（前向/反向），单组外围电路复用，显著提高训练效率
  - 2D FeFET 器件制备与建模：基于 CuInP₂S₆/MoS₂ 异质结构的铁电场效应晶体管实际制备，完整行为建模（$A_{\text{LTP}}=3.2$, $A_{\text{LTD}}=-4.3$）校准实验数据
  - 算法-器件协同设计：将器件物理特性（HRS/LRS 稳定性）明确纳入算法设计，软约束自适应调节权重密度
  - 显著性能提升：即使在严重器件不对称条件下，NAT 在多个基准任务（VGG6/11, ResNet18 × SVHN/CIFAR10/100）上相比基线方法平均提升 15.1% 准确率
  - 能效优势：NOVA 相比 GPU 峰值能效实现 33.58× 平均能效提升（51.08 TOPS/W）
  - 完整仿真框架：权重映射→电导调谐→模拟计算三阶段流程，基于 NeuroSim/MNSim 的硬件评估
- **技术价值**：S 级（片上训练算法-器件协同设计首创，填补仓库 eNVM 片上训练方向空白，NAT 方法可推广到其他新兴存储器技术，完整器件-算法-架构-系统研究范式）

### 91. Nova：面向深度学习的端到端 MLIR 编译器

- **原标题**：Nova: An End-to-End MLIR Compiler for Deep Learning
- **作者**：Adwaid Suresh, Aparna A, Harshini V M, Jona Delcy C A, Killi Uma Maheswara Rao, Ram Charan Golla, Surendra Vendra
- **机构**：Blubridge AI
- **日期**：2026-07-15（初版），2026-09-02（第三版）
- **类型**：学术论文（技术报告）
- **来源**：arXiv:2608.00029v3 [cs.AI]
- **译文**：[works/arxiv-2608-00029-translation.md](../works/arxiv-2608-00029-translation.md)
- **原文**：https://arxiv.org/abs/2608.00029 · [HTML](https://arxiv.org/html/2608.00029v3)
- **核心创新**：
  - 统一可微分 IR（nova 方言）：首个将前向传播和反向传播原生统一到单个 MLIR 函数的编译器，解锁全图优化能力
  - 编译时梯度同步：将分布式训练的梯度同步（DDP）直接嵌入 IR，通过静态注入 llvm.call 回调实现网络-计算重叠，突破 eager 框架运行时 hook 限制
  - 解析式配置器（Analytic Configurator）：从硬件约束直接推导 tile size、warp 映射和内存计划，将编译时间控制在微秒级（JIT 可承受），取代分钟级自动调优搜索
  - 激进的跨算子融合：将复杂因果注意力子图、逐元素操作、内存受限归一化直接折叠为单一融合内核，大幅减少全局内存往返
  - 原生 Transformer 支持：FlashAttention 风格的融合注意力作为编译器一等公民降级路径，在线 softmax、因果掩码、base-2 指数计算
  - 硬件感知优化：自动 ldmatrix 映射、共享内存 swizzling、软件流水线、多缓冲、寄存器级优化，维持高 Tensor Core 利用率
  - 结构化哈希 JIT 缓存：地址无关的缓存机制，保证编译成本仅支付一次
  - 跨硬件可移植性：从消费级 RTX 3060 到企业级 Ada 6000 无缝扩展，编译器自动适配 SM 数量和共享内存限制
  - 端到端性能：GPT-2 124M 训练达到 441K tokens/秒（平均），优于 eager 执行 8.5%，优于 torch.compile 8.8%
  - 内存优化：对比 eager 减少 14.7%，对比 torch.compile 减少 22.6%，严格保持数值一致性
- **技术价值**：S 级（首个 MLIR 端到端训练编译器，填补深度编译器技术空白，连接 MLIR 社区与 AI 训练，完整的系统实现从 IR 设计到性能评估）

### 92. Sim-FA：面向细粒度异步流水线分析的 GPGPU 模拟器框架

- **原标题**：Sim-FA: A GPGPU Simulator Framework for Fine-Grained Asynchronous Pipeline Analysis
- **作者**：Zhongchun Zhou, Yuhang Gu, Chengtao Lai, Ya Wang, Zeyu Han, Wei Zhang, Jun Liu
- **日期**：2026-05-01（初版），2026-09-02（v4）
- **类型**：学术论文
- **来源**：arXiv:2605.00555v4 [cs.AR]
- **译文**：[works/arxiv-2605-00555-translation.md](../works/arxiv-2605-00555-translation.md)
- **原文**：https://arxiv.org/abs/2605.00555 · [HTML](https://arxiv.org/html/2605.00555v4)
- **核心创新**：
  - WarpGroup 导向周期精确仿真抽象：首个针对 Hopper 异步 ML 核函数的 WarpGroup 级模拟器，显式保留 TMA 传输、WGMMA 执行、屏障同步、生产者-消费者调度与存储层次结构的时序可见交互
  - 算子无关 TTGIR 前端：在 Triton GPU IR 层级插桩，无需算子特定代码，23 种 GEMM 形状验证达到 5.49% MAPE
  - FlashAttention-3 专用前端：针对非对称流水线、softmax、乒乓同步的复杂性，达到 5.7% MAPE（H800）和 3.28% MAPE（H20）
  - 容量感知流量模型（SimFA-python）：修正了现有解析模型对长序列 DRAM 流量的低估，通过并发感知波因子捕获 L2 容量限制导致的 K/V 重复获取
  - 7.4× 仿真加速：相比 Accel-Sim 2.0 的几何平均加速比，主机内存占用降低 5-23×
  - 详细硬件建模：TMA 引擎（设置延迟分解、分区 L2、RemoteCopy 代理、MSHR 限流）、事件驱动执行、气泡校准
- **技术价值**：A 级（填补学术界对 Hopper 异步特性模拟器支持的空白，为 LLM 性能分析和硬件-软件协同设计提供周期精确工具）

### 93. KernelFoundry：硬件感知的进化式 GPU 内核优化

- **原标题**：KernelFoundry: Hardware-Aware Evolutionary GPU Kernel Optimization
- **作者**：Nina Wiedemann, Quentin Leboutet, Michael Paulitsch, Diana Wofk, Benjamin Ummenhofer
- **机构**：Intel Corporation
- **日期**：2026-03-12（初版），2026-09-03（v2）
- **类型**：学术论文
- **来源**：ICML 2026 · arXiv:2603.12440v2 [cs.DC]
- **译文**：[works/arxiv-2603-12440-translation.md](../works/arxiv-2603-12440-translation.md)
- **原文**：https://arxiv.org/abs/2603.12440 · [HTML](https://arxiv.org/html/2603.12440v2)
- **核心创新**：
  - MAP-Elites 质量多样性搜索：维护多样化内核实现档案库，使用内核特定行为维度（内存访问模式、算法结构、并行协调）防止模式坍塌
  - 元提示词进化：提示词与内核代码共同进化，发现任务特定优化策略，对抗上下文退化
  - 模板化参数优化：自动调优硬件相关参数（块大小、分块尺寸等）
  - 跨平台 SYCL 支持：首个系统性针对 SYCL（Intel/NVIDIA/AMD 通用）的 LLM 内核生成工作
  - 三维行为描述符：内存访问模式（标量→向量化→共享内存→多级层次）、算法结构（直译→融合→重构→改进）、并行协调（无同步→屏障→子组原语→全局协调）
  - 梯度引导选择：结合适应度梯度、改进率梯度和探索梯度指导父代选择和变异方向
  - 分布式框架：支持远程硬件访问，灵活用户输入层（任意指令、自定义测试框架）
  - 性能表现：KernelBench 上 SYCL 平均 2.3× 加速，CUDA 与先前工作持平或更优
- **技术价值**：A+ 级（LLM 驱动的 GPU 内核优化重要突破，首次系统性解决模式坍塌和上下文退化问题，跨平台 SYCL 填补生态空白，完整的进化算法-LLM 融合范式）

### 94. Random Attention：重新审视 KV Cache 驱逐以实现高效推理

- **原标题**：Random Attention: Rethinking KV Cache Eviction for Efficient Reasoning
- **作者**：Heng Wang, Jielin Qiu, Wenting Zhao, Cheng Qian, Liangwei Yang, Jiawei Han, Heng Ji, Silvio Savarese, Shelby Heinecke, Huan Wang
- **机构**：Salesforce AI Research, University of Illinois Urbana-Champaign
- **日期**：2026-09-03
- **类型**：学术论文
- **来源**：arXiv:2609.03430v1
- **译文**：[works/arxiv-2609-03430-translation.md](../works/arxiv-2609-03430-translation.md)
- **原文**：https://arxiv.org/abs/2609.03430
- **核心创新**：
  - 颠覆性发现：证明复杂选择信号在 KV cache 驱逐中几乎无价值
  - Random Attention：保护 prompt + 每头内均匀随机驱逐（零打分）
  - 实验覆盖：4 模型（Qwen3-4B/14B/32B, Phi-4-reasoning）× 6 推理任务
  - 性能：匹配最强基线准确率，vLLM 吞吐量提升 32–43%
  - 机制解释：prompt 脆弱性 + 推理轨迹双层冗余（文本重述 + 跨头副本汇聚）
  - 植入事实探测实验：证明跨注意力头副本汇聚的超可加性
  - 代码开源：https://github.com/SalesforceAIResearch/Random-Attention
- **技术价值**：S 级（挑战领域核心假设，简洁方法击败复杂信号，部署即用，推理优化重大突破）

### 95. DRET：通过优先级嵌入迁移实现参数高效的生物医学领域适应

- **原标题**：Distilled Rapid Embedding Transfer (DRET): Parameter-Efficient Biomedical Domain Adaptation via Priority-Based Embedding Transfer
- **作者**：Girish Sundaram, Daniel Berleant
- **机构**：University of Arkansas at Little Rock
- **日期**：2026-07-04
- **类型**：学术论文
- **来源**：arXiv:2609.02898v1
- **译文**：[works/arxiv-2609-02898-translation.md](../works/arxiv-2609-02898-translation.md)
- **原文**：https://arxiv.org/abs/2609.02898
- **核心创新**：
  - DRET 优先级嵌入迁移：分层选择最权威源模型嵌入注入小模型
  - 无需原始语料：从 BioBERT/ClinicalBERT 等迁移知识，数据隐私友好
  - 方法演进：统一分词器合并（1.x）→ 混合平均（2.0）→ 优先级迁移（3.x）→ 不平衡感知损失（4.x）
  - 66M 参数 DistilBERT 达到数倍规模模型性能（平衡准确率、召回率、ROC-AUC）
  - PICO 分类：词元级序列标注，12 项评估指标，3 折交叉验证
  - 嵌入空间验证：余弦相似度 0.137、语义偏移 1.674、t-SNE 可视化证明迁移发生
  - 类别不平衡处理：加权交叉熵 + 焦点损失，提升少数类召回率
- **技术价值**：A 级（参数高效领域适应实用方法，资源受限场景的可行路径，系统综述自动化与临床决策支持应用）

### 96. MemoryLACE：记忆生命周期感知的整合与证据检索

- **原标题**：MemoryLACE: Memory Lifecycle-Aware Consolidation and Evidence Retrieval
- **作者**：Meriem Yacoubi, Pia Schmidt, Nenad Petrovic, Ahmed Frikha, Martin Kirchhoff, Alois Knoll
- **机构**：Technical University of Munich; inovex GmbH; Cerebras Systems Inc.
- **日期**：2026-09-02
- **类型**：学术论文
- **来源**：arXiv:2609.03201
- **译文**：[works/arxiv-2609-03201-translation.md](../works/arxiv-2609-03201-translation.md)
- **原文**：https://arxiv.org/abs/2609.03201
- **核心创新**：
  - 显式生命周期建模：通过稀疏的合并、取代、矛盾关系建模文本证据演化
  - 原子级记忆表示：保留自然语言记忆及其溯源信息
  - 关系感知检索：重构证据单元，暴露当前、历史、支持和冲突证据
  - 两阶段架构：记忆构建与整合、证据检索与上下文构建
  - BEAM 基准：Qwen3.5-9B 达到 51.9% 整体性能（最强）
  - 运行时优化：相比 Hindsight 减少 66.6% 运行时间（2.99× 加速）
  - StructMemEval：100% 状态跟踪和树形推理准确率，整体 52.08%（超越 Mem-Agent 17+ 个百分点）
  - 消融实验：生命周期扩展（-5.16）和时序感知（-4.97）为主要贡献因素
- **技术价值**：A 级（长期记忆系统创新，显式生命周期建模在轻量级和结构化之间的有效平衡，性能与效率兼具）

### 97. SGD-KV：总结引导的键值缓存压缩

- **原标题**：SGD-KV: Summarization Guided KV Cache Compression
- **作者**：Zeyu Liu, Woomin Song, Xuandi Fu, Sai Muralidhar Jayanthi, Vivek Govindan, Aram Galstyan, Sravan Babu Bodapati, Srikanth Ronanki
- **机构**：USC, USA; KAIST, Korea; Amazon AGI, USA
- **日期**：2026-09-03
- **类型**：学术论文
- **来源**：arXiv:2609.03235 [cs.CL]
- **译文**：[works/arxiv-2609-03235-translation.md](../works/arxiv-2609-03235-translation.md)
- **原文**：https://arxiv.org/abs/2609.03235 · [HTML](https://arxiv.org/html/2609.03235v1)
- **核心创新**：
  - 提出"总结头"（summarization heads）新概念：识别专门负责层次化信息聚合的注意力头
  - 分块总结诊断任务：通过分块识别 + 关键词提取任务系统评估注意力头的总结能力
  - 头感知缓存预算分配：基于总结得分 + 注水算法改进，智能分配每个注意力头的缓存预算
  - SOTA 性能：在 100 万 token 上下文下实现 75% KV 缓存压缩率，同时保持模型精度
  - 实验验证：Qwen2.5-7B-1M 和 Qwen3-32B 在 MRCR、ETHIC、BABILong 等长文本基准测试上的系统评估
  - 消融研究：证明总结提示可作为高效代理查询，在查询不可用时缓解性能下降
  - 跨数据集泛化：在 6 个总结数据集（DialogSum、SAMSum、CNN/Dailymail、XSum、Dolly、WikiLingua）上验证总结头的稳定性
  - 与其他头类型对比：总结头捕获超越检索头和 R2 头的独特注意力模式
- **技术价值**：A+ 级（长文本推理优化领域的重要创新，NeurIPS 2026 Workshop 录用，"总结头"概念为注意力机制功能特化研究开辟新方向，百万 token 场景的工程实用价值显著）

### 98. 学习保留什么：多智能体LLM系统中高效协作的门控记忆路由

- **原标题**：Learning What to Retain: Gated-Memory Routing for Efficient Collaboration in Multi-Agent LLM Systems
- **作者**：Rakibul Hasan Rajib, Mengxing Zheng, Qian Lou
- **机构**：University of Central Florida
- **日期**：2026-08-31
- **类型**：学术论文
- **来源**：arXiv:2609.00237 [cs.AI]
- **译文**：[works/arxiv-2609-00237-translation.md](../works/arxiv-2609-00237-translation.md)
- **原文**：https://arxiv.org/abs/2609.00237 · [HTML](https://arxiv.org/html/2609.00237v1)
- **代码**：https://github.com/rajibrhasan/gated-memory-routing
- **核心创新**：
  - 门控记忆路由（Gated-Memory Routing）：基于学习的选择性执行记忆进行多智能体编排，解决"执行历史过载"问题
  - 记忆写入门（Memory Write Gate）：仅提交非冗余推理步骤，采用学习的最大边际相关性（MMR）准则平衡相关性与新颖性
  - 检索门（Retrieval Gate）：为每个智能体提供步骤自适应的紧凑记忆子集，独立决策每条记录是否呈现
  - 历史感知角色分配器：基于当前状态（query + 门控记忆）选择智能体专业化角色，通过VAE编码角色描述支持迁移
  - LLM路由器：角色条件策略动态选择骨干模型（3B-32B异构池），匹配当前推理需求与模型能力成本
  - 自适应停止控制器：基于门控记忆状态决定执行深度，采用GRU递归状态捕获证据积累趋势
  - 组相对策略优化（GRPO）：端到端训练路由、门控和停止策略，使用每查询基线消除难度差异
  - 实验验证：5个基准（MATH、GSM-Hard、MBPP、HumanEval、MMLU-Pro）平均准确率超最强基线2.44个百分点，HumanEval推理成本降低31.9%
  - 消融研究：LLM路由器对准确率影响最大（-14.0%），停止控制器成本节省>40%，两个门联合提升2.56-6.25个百分点
  - 路由范式对比：门控记忆路由在准确率与完整历史路由相当（70.55 vs 70.27）的同时成本降低40%（GSM-Hard）
- **技术价值**：A 级（多智能体系统编排的方法论突破，门控记忆机制创新性强，在保持准确率的同时显著降低推理成本，完整的数学形式化和端到端优化框架）

### 99. Latent Recurrent Thoughts: 利用冻结LLM进行推理的潜在表示循环精化

- **原标题**：Latent Recurrent Thoughts: Recurrent Refinement of Proposed Latents for Reasoning with Frozen LLMs
- **作者**：Zhaoliang Chen, Jie Fu
- **机构**：Emory University, IQuest Research
- **日期**：2026-09-01
- **类型**：学术论文
- **来源**：arXiv:2609.01117 [cs.AI]
- **译文**：[works/2609-01117-translation.md](../works/2609-01117-translation.md)
- **原文**：https://arxiv.org/abs/2609.01117 · [HTML](https://arxiv.org/html/2609.01117v1)
- **核心创新**：
  - Latent Recurrent Thoughts (LRT)：冻结解码器 + 任务专用提议器 + 循环精化器的三层架构
  - 任务专用提议器：双向Transformer编码器（4.2M参数），替代通用助手LM，解决符号任务上的崩溃问题
  - 循环精化器（TRM）：微型循环网络（7M参数）通过有界残差修正迭代改进潜在表示，支持多步计算展开
  - 向量值转换 vs 标量能量场：循环推理器实现约束传播和迭代修正，优于EBM-CoT的能量梯度校准
  - 冻结LLM范式：仅训练11.2M参数辅助模块，Qwen3-8B解码器参数完全冻结，避免灾难性遗忘
  - 符号推理突破：Countdown-4准确率56.7%（SoftCoT 5.9%、EBM-CoT 8.4%、零样本CoT 30.0%），通用提议器在偏离自然语言任务上主动破坏性
  - 自然语言推理：HumanEval、MBPP、StrategyQA上持续优于基线，在相同冻结解码器和训练预算下验证方法有效性
  - 对照实验：三种方法共享相同注入接口、冻结LLM（Qwen3-8B）、提示、数据和训练预算，提议器和精化器为唯一变量
  - 推理预算对比：LRT以极小推理成本超越非思考模式CoT提示；思考模式在5个基准中3个击败LRT但花费5-450×推理计算
  - 循环推理器首次配对预训练LLM：迭代潜在计算（循环推理器）+ 广泛序列建模能力（冻结LLM）分离组件协同
- **技术价值**：A 级（冻结LLM推理增强的方法论突破，首次将循环推理器与预训练LLM配对，符号推理任务显著提升，完整架构设计和严格对照实验）

### 100. BOW：训练语言模型对可能的下一词进行推理

- **原标题**：BOW: Training Language Models to Reason Over Plausible Next Words
- **作者**：Ming Shen, Zhikun Xu, Jacob Dineen, Xiao Ye, Ben Zhou
- **机构**：Arizona State University
- **日期**：2025-06-16（最后更新：2026-08-31）
- **类型**：学术论文
- **来源**：arXiv:2506.13502 [cs.CL]
- **译文**：[works/arxiv-2506-13502-translation.md](../works/arxiv-2506-13502-translation.md)
- **原文**：https://arxiv.org/abs/2506.13502 · [HTML](https://arxiv.org/html/2506.13502v4)
- **核心创新**：
  - 识别基于 RL 的下一词推理中的"答案中心化偏差强化"失效模式：当多个续词合理时，传统方法会将模型的先验偏好转化为自我辩护的轨迹
  - BOW（Bottlenecked Next-Word Exploration）：瓶颈式下一词探索框架，训练模型生成对合理续词空间的自包含、中立和全面描述
  - 核心奖励机制：冻结评分器仅从生成的推理轨迹计算奖励，而不单独接收原始上下文，迫使轨迹承担信用分配责任
  - BOW-Reg：在核心奖励基础上添加轻量级宽度正则化器（$L_1$ 距离惩罚），抑制向单一答案的过早坍缩
  - 软概率奖励：$r_{\text{core}}(\tau) := P_{J_\phi}(w^* \mid \tau)$，提供分级奖励信号而非二元精确匹配，更好匹配语言不确定性
  - 在 Qwen2.5-7B 和 LLaMA3.1-8B 两个主干上，10 个通用推理基准保持竞争力，在 SharedRef 上达到最高正确性（Qwen: 78.85%），在 HoWN-Simple 上达到最低单义坍缩率（LLaMA: 7.36%）
  - 人工评估（150 个上下文）：BOW-Reg 在全面性维度获得 83% 偏好率，显著高于 BOW-Core（52%）和 Vanilla（48%）
  - 评分器鲁棒性：核心奖励在不同评分器家族（Qwen vs LLaMA）、模型大小（1B-8B）和奖励锐度（温度 2-5）下平均性能变化小于 1.2 个点
  - 形式化分析：附录 A 提供奖励路径瓶颈的定理证明，附录 B 论证软奖励优于二元奖励
- **技术价值**：S 级（RL 驱动下一词推理的方法论创新，识别并解决重要失效模式，实验完整且理论扎实，跨多个维度验证有效性）

### 101. 异质智能

- **原标题**：An Alien Mind
- **作者**：Jakub Pachocki
- **机构**：OpenAI（首席科学家）
- **日期**：2026-09-06
- **类型**：技术博客 / 立场声明
- **来源**：OpenAI 官方博客
- **译文**：[works/openai-alien-mind-translation.md](../works/openai-alien-mind-translation.md)
- **原文**：https://openai.com/index/an-alien-mind/
- **核心创新**：
  - 提出**目标对齐（goal alignment）vs 价值对齐（value alignment）**理论框架：目标对齐关注 AI 是否尝试完成设定目标，价值对齐关注 AI 是否内化并泛化高层次原则
  - 系统阐述**思维链监控（chain-of-thought monitoring）**技术：通过不监督推理过程本身，使思维链在训练中没有动机隐藏不对齐想法，从而精确监控由推理带来的能力增长
  - 揭示思维链监控能力正在减弱的三大原因：推理过程与工具使用混合、AI 操纵自身推理能力增强、预训练性能提升导致无需语言化推理也能变聪明
  - 讨论两类对齐训练方法及其失效模式：目标导向强化学习方法脆弱且依赖训练覆盖；预训练分布泛化方法对优化压力缺乏鲁棒性
  - 首次公开 GPT-6 Astra 和 GPT-5.6 Sol 的对齐进展比较
  - 分析**递归自我改进（RSI）**的技术路径：自动化 AI 研究是更戏剧性的用算力扩展智能的形式，核心挑战是让人类保持在持续改进循环中
  - 呼吁国际协调与自愿减速：认为没有实验室已将对齐和监控解决到足够程度，能够负责任地长期保持最大速度扩展
  - 提出可扩展防御的必要性：需要强大对齐的 AI 来防御恶意智能体、保护基础设施、发明新的保护措施
- **技术价值**：S+ 级（OpenAI 首席科学家对 AI 安全与对齐问题的权威系统性阐述，提出清晰的理论框架，揭示关键技术挑战，代表头部实验室的战略立场）

### 102. 深度思维对齐：用于视频推理的轨迹级潜在蒸馏

- **原标题**：Deep Thought Alignment: Trajectory-Level Latent Distillation for Video Reasoning
- **作者**：Ao Shen, Yongheng Zhang, Yinghui Li, Manning Wang, Di Yin, Xing Sun
- **机构**：Tencent Youtu Lab, Fudan University
- **日期**：2026-08-17 (v1), 2026-09-01 (v2)
- **类型**：学术论文
- **来源**：arXiv:2608.16316v2
- **译文**：[works/arxiv-2608-16316-translation.md](../works/arxiv-2608-16316-translation.md)
- **原文**：https://arxiv.org/abs/2608.16316
- **核心创新**：
  - 指出传统在线策略蒸馏（OPD）仅在输出层监督的根本性限制：输出级监督无法直接约束推理过程中形成的潜在表示
  - 提出 **Latent-OPD（潜在空间在线策略蒸馏）**：在 OPD 基础上增加轨迹级潜在蒸馏，将知识蒸馏从输出分布扩展到隐藏表示
  - **轨迹尾状态对齐**：使用轨迹末尾位置的隐藏状态作为紧凑全局锚点，避免密集视觉 token 对齐的噪声和成本
  - **渐进式教师前瞻映射**：将学生中后层与更深的教师层对齐，解决异构模型架构差异问题
  - **正确性过滤的轨迹锚点**：仅保留最终答案正确的教师轨迹作为监督信号
  - 6 个视频推理基准验证：16 帧 Latent-OPD 性能超过 32 帧标准 OPD，Video-MMMU 提升高达 +7.0%
  - 推理阶段无额外开销：教师模型和投影头仅训练时使用
- **技术价值**：A+ 级（扩展 OPD 理论框架，解决输出级监督的根本性限制，显著提升帧效率和长视频理解能力，实验严谨完整）

### 103. AI 模型协同设计：硬件友好的 LLM 设计

- **原标题**：AI Model Co-Design: Hardware-Friendly LLM Design
- **作者**：Elizabeth Goodman
- **机构**：NVIDIA
- **日期**：2026-07-10
- **类型**：技术博客
- **来源**：NVIDIA Developer Blog
- **译文**：[works/nvidia-ai-model-codesign-translation.md](../works/nvidia-ai-model-codesign-translation.md)
- **原文**：https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/
- **核心创新**：
  - 系统性阐述 AI 模型-硬件协同设计方法论，提出 7 条可操作的架构设计指导原则
  - **硬件友好维度设计**：优先选择接近方阵的权重矩阵，维度对齐到 128 的倍数（理想为 256/512），避免 tile 量化损失
  - **算术强度优化**：通过 roofline 模型分析，揭示模型维度与批大小对充分利用计算资源同样重要
  - **宽优于深原则**：在固定参数预算下，更宽的模型通过更大权重重用和更短关键路径提供更高算术强度和更低延迟
  - **NVFP4 量化技术**：分层缩放的 4-bit 量化（FP8 微块级 + FP32 张量级），DeepSeek-R1 准确性接近 FP8 同时提供 4-bit 计算速度
  - **大规模专家并行**：通过 Wide-EP 扩展 EP 跨多 GPU 提升 MoE 全局并发和聚合带宽，解决全互连通信和负载不平衡
  - **流水线并行设计**：规则可重复层模式支持平衡的 CPP（分块流水线并行），降低首 token 延迟同时保持吞吐量
  - **混合并行策略**：Helix Parallelism 解耦注意力和 FFN 并行化，在低并发场景通过沿序列维度分片 KV 缓存突破 KV 头数限制
  - 包含 GB300 实测数据、GEMM 维度分析、tile 量化效应、DeepSeek-R1 量化对比等 9 个图表
  - 提供完整工具链：NVIDIA Model Optimizer（NVFP4 量化）、TensorRT-LLM（并行策略配置）
- **技术价值**：A+ 级（模型-硬件协同设计的系统性方法论，从算术强度、tile 对齐到并行策略的完整决策框架，填补架构设计与硬件效率之间的桥梁）

### 104. AI 模型协同设计：利用推测解码加速 LLM 推理

- **原标题**：Co-Designing AI Models Using Speculative Decoding for Faster LLM Inference
- **作者**：Tanya Lenz
- **机构**：NVIDIA
- **日期**：2026-09-02
- **类型**：技术博客
- **来源**：NVIDIA Developer Blog
- **译文**：[works/nvidia-speculative-decoding-codesign-translation.md](../works/nvidia-speculative-decoding-codesign-translation.md)
- **原文**：https://developer.nvidia.com/blog/co-designing-ai-models-using-speculative-decoding-for-faster-llm-inference/
- **核心创新**：
  - 推测解码工程化框架：提供草稿长度（D）与草稿机制的定量选择指南，填补推理优化从理论到实践的空白
  - **5 条量化指南**：涵盖 GEMM 优化（增加 D 推入计算受限区域）、注意力优化（D ≈ 128/(B×G) - 1）、tile 对齐（G×(1+D) 为 128 倍数）、低延迟场景（AL 增益抵消草稿成本）、草稿机制选择（平衡 AL 与草稿开销）
  - **草稿机制对比表**：7 维度系统对比外部草稿模型、MTP、EAGLE-3、DFlash、DSpark、n-gram（架构、输入、训练成本、内存开销、推理延迟、适用场景）
  - **GEMM 性能分析**：D=8 时只需 1/8 批量大小即可达计算受限，MoE 稀疏化和长上下文场景下更大草稿长度更具吸引力
  - **注意力性能分析**：推测将计算强度从 G×d_head 增至 G×d_head×(1+D)，G=32 在更小 D 时达饱和，超过饱和点继续增加 D 会减慢注意力密集型负载
  - **tile 对齐优化**：G×(1+D) 跨越 128 倍数时运行时间阶梯式增长，未对齐会导致最后 tile 部分利用但全额成本
  - **低延迟加速公式**：加速 ≈ (L_target + L_draft) / (L_target + AL × L_draft)，草稿开销 = r_d / (1 + r_d)
  - **SPEED-Bench 实测**：Qwen 3.5 系列（122B/35B/4B）在 32K 拆分上的 AL 曲线，外部草稿 AL 持续改进而 MTP/DFlash 较早平稳
  - **草稿生成开销对比**：单层 MTP（11 步，T_draft = 11×T_layer）vs 五层 DFlash（一次并行，T_draft = 5×T_layer）
  - 包含 6 张性能曲线（帕累托前沿、GEMM 吞吐量、注意力 TFLOPS、运行时间阶梯、AL 与 D 关系）
  - 提供完整工具链：NVIDIA Model Optimizer（EAGLE-3/DFlash/DSpark 训练示例）、SPEED-Bench（基准测试）、TensorRT-LLM（草稿开销量化）
- **技术价值**：A+ 级（协同设计系列完结篇，推测解码的系统性工程化指南，量化关联 AL/草稿长度/硬件特性，从 GEMM tile 对齐到草稿机制训练成本的完整决策框架）

### 105. AI 模型协同设计：面向快速交互式长上下文推理的注意力机制优化

- **原标题**：Co-Designing AI Model Attention for Fast, Interactive Long-Context Inference
- **作者**：Tanya Lenz
- **日期**：2026-07-31
- **类型**：技术博客
- **来源**：NVIDIA Technical Blog
- **译文**：[works/nvidia-codesign-attention-inference-translation.md](../works/nvidia-codesign-attention-inference-translation.md)
- **原文**：https://developer.nvidia.com/blog/co-designing-ai-model-attention-for-fast-interactive-long-context-inference/
- **核心创新**：
  - 系统性的 AI 模型-硬件协同设计方法论
  - 分组大小 (G)、头维度 (Hsz)、序列长度的性能影响分析
  - 基于 Roofline 模型的算术强度分析
  - FlashAttention GEMM 形状详解
  - 张量并行 (TP) 的限制与替代方案（ADP、KVP）
  - 四条实用设计指南：优化 decode 效率、硬件对齐、KV 状态压缩、并行策略匹配
- **技术价值**：A 级（推理优化方法论，与第 103 篇形成系列）

### 106. 面向内存高效 MoE 推理的缓存感知联合路由器适配

- **原标题**：Cache-Aware Joint Router Adaptation for Memory-Efficient MoE Inference
- **作者**：Zhenhe Wu, Yaping Jin, Qinghua Xing, Hang Zhou, Wei He, Xianjie Wu, Xianfu Cheng, Jian Yang, Hanting Chen
- **日期**：2026-09-04
- **类型**：学术论文
- **来源**：arXiv:2609.04895
- **译文**：[works/arxiv-2609-04895-translation.md](../works/arxiv-2609-04895-translation.md)
- **原文**：https://arxiv.org/abs/2609.04895
- **核心创新**：
  - 将 MoE 专家缓存管理从运行时调度问题重新定位为**模型侧的后训练算法问题**
  - 提出两阶段缓存路由框架：**时序路由器**（仅更新模式，无主动加载）和**时空路由器**（增加预访问细化）
  - **联合后训练**适配 MoE 骨干和辅助缓存路由器，同时保留原生 Top-K 专家选择规则
  - 时序路由器：预测同层专家复用，访问后保留策略，零主动传输开销
  - 时空路由器：利用因果前驱隐状态进行预访问缓存细化，有界的主动加载预算
  - 在 Qwen3-30B 和 GPT-OSS-20B 上系统评估（GSM8K、MATH、CommonsenseQA）
  - 相比最强基线 ProMoE：调整命中率提升 1.15–18.03 个点，传输量减少 4.6–53.3%（Qwen3）
  - 详细消融研究：适配范围（auxiliary-only vs joint）、路由器组合、缓存容量、细化预算、损失权重
  - 算法设计完整：包含共享访问后更新算法和完整时空路由器推理算法
- **技术价值**：A 级（MoE 推理优化的创新视角，将缓存管理转为可学习的模型问题，方法论完整且实验充分）

### 107. MaxKernel：面向 TPU 的智能体化内核生成

- **原标题**：MaxKernel: Agentic Kernel Generation for TPUs
- **作者**：Shangkun Wang, Nina Cai, Charles Hong, Julian Walker, et al.
- **日期**：2026-09-03
- **类型**：学术论文
- **来源**：arXiv:2609.04523
- **译文**：[works/arxiv-2609-04523-translation.md](../works/arxiv-2609-04523-translation.md)
- **原文**：https://arxiv.org/abs/2609.04523
- **GitHub**：https://github.com/AI-Hypercomputer/accelerator-agents/tree/main/MaxKernel
- **核心创新**：
  - **多智能体内核生成框架**：首个针对 TPU 的多智能体系统，利用 LLM + 实时编译器反馈自动生成和优化硬件内核
  - **三种编排范式**：(1) HITL（人在回路中）用于协作式设计；(2) Auto（自主循环）全自动优化；(3) Graph-based Search（基于图的搜索）全局设计空间探索
  - **模块化子智能体架构**：专门的规划、实现、测试、自动调优、性能分析子智能体，与编译器流水线和 XProf 性能分析工具集成
  - **RAG 知识存储**：动态检索硬件文档和框架规范，排除人工调优内核以评估智能体泛化能力
  - **JaxBench 基准评估**：50 个多样化 TPU 内核任务，实现 1.58× 几何平均加速比（相比 XLA 基线）
  - **超越人类专家**：在 8 个生产内核上，MaxKernel 达到 2.32× 加速比，超过人工手写内核的 2.02×
  - **搜索算法对比**：并行搜索（深度优先，5 次迭代）vs 束搜索（广度优先，束宽 3），分析深度-广度权衡
  - **SOTA 模型加速**：Qwen3-Next 训练步骤 4.70×，DeepSeek-V4 稀疏注意力预填充 7.85×，MLA v1 延迟降低 8.68%
  - **开源框架**：完整代码和实验可复现，适用于 JAX/Pallas TPU 开发
- **技术价值**：A+ 级（AI 智能体在编译器优化的突破性应用，系统设计完整，实验全面，性能超越人类专家）

### 108. GraphMend：修复 PyTorch 2 中图断裂的代码转换技术

- **原标题**：GraphMend: Code Transformations for Fixing Graph Breaks in PyTorch 2
- **作者**：Savini Kashmira, Jayanaka L. Dantanarayana, Thamirawaran Sathiyalogeswaran, Krisztian Flautner, Lingjia Tang, Jason Mars
- **日期**：2026-09-03
- **类型**：学术论文
- **来源**：arXiv:2509.16248
- **译文**：[works/arxiv-2509-16248-translation.md](../works/arxiv-2509-16248-translation.md)
- **原文**：https://arxiv.org/abs/2509.16248
- **会议**：CGO 2027
- **核心创新**：
  - **源码级图断裂自动修复**：首次系统性解决 PyTorch 2 FX 图断裂问题，在 AST 层面而非字节码层面进行转换
  - **三种自动化转换规则**：(1) 谓词化数据依赖控制流（重写为 torch.where）；(2) 图结尾延迟副作用（缓冲 print/logger 调用）；(3) 谓词化陷阱降低（torch.\_assert_async 替换 raise）
  - **保守合法性分析**：基于 AST、CFG 和符号表的静态分析，仅在语义保持条件可静态确立时应用转换
  - **Jaseci 编译框架集成**：利用 UniiR（统一中间表示）进行富语义分析，在字节码生成前重构代码
  - **大规模实证研究**：调查 195 个 Hugging Face 模型，13.8% 存在图断裂（包括 T5、Whisper、BART、Phi-4 等广泛使用模型）
  - **高修复率**：消除 147 个图断裂中的 107 个（73%），完全修复 21/27 模型
  - **显著性能提升**：最高 26× 冷启动加速（平均 5×），最高 1.39× 稳态加速（RTX 3090/A40/H100）
  - **服务框架兼容**：修复后的模型支持 torch.compile(fullgraph=True)，满足 vLLM/SGLang 的全图捕获要求
  - **语义保持证明**：形式化证明每种转换规则的正确性，保持张量输出、可见状态、日志输出和异常
- **技术价值**：A+ 级（编译器技术在深度学习系统的创新应用，解决真实生产问题，方法论完整，评估全面）

### 109. mostik.ai —— AI 模型间的潜在通信

- **原标题**：mostik.ai — latent communication between AI models
- **作者**：mostik.ai 团队
- **日期**：2026-09-02
- **类型**：技术博客
- **来源**：mostik.ai
- **译文**：[works/mostik-latent-comm-translation.md](../works/mostik-latent-comm-translation.md)
- **原文**：https://mostik.ai/read-more
- **核心创新**：
  - **模型间潜在通信**：通过训练的桥梁（bridge）直接传递隐藏状态（hidden states），而非文本，实现低损耗模型协作
  - **冻结模型架构**：两个模型权重保持冻结，仅训练连接它们的桥梁，利用已存在的表征空间几何结构
  - **显著性能提升**：大模型（GLM-5.2, 753B）→ 小模型（Qwen-3.5, 4B），小模型性能提升 25%（困难任务提升 2 倍）
  - **计算成本降低**：桥接对比等效中型模型计算量降低 2.5 倍，在所有测试点显示帕累托改进
  - **理论基础**：引用可解释性研究（Hanna & Ameisen, Anthropic 团队），证明隐藏状态包含未显式输出的深层推理
  - **应用场景**：低延迟服务（大模型预填充 + 小模型解码）、异步批处理、可观测性工具（干预传输状态）
  - **未来方向**：蒸馏（训练期间的内部监督）、专业化（通过附加模块扩展大模型）、多模型协同训练
- **技术价值**：A- 级（多模型协作新范式，填补仓库技术盲区，有实验验证但缺少学术级完整方法论）

### 110. 迈向概念的通用语言：综述

- **原标题**：Towards a universal language of concepts: A survey
- **作者**：Aishni Parab
- **日期**：2026-09-03
- **类型**：学术综述论文
- **来源**：arXiv:2609.04528
- **译文**：[works/arxiv-2609-04528-translation.md](../works/arxiv-2609-04528-translation.md)
- **原文**：https://arxiv.org/abs/2609.04528
- **核心内容**：
  - **程序作为概念表示**：提出程序是概念通用表示的强候选者，满足模块化、抽象、状态变化、因果性、不确定性五个必要属性
  - **两种表示范式**：(1) 概念作为程序实例集合（生成式规则、PCFG、贝叶斯推理）；(2) 概念作为相互依赖的程序（组合逻辑 S&K 组合子）
  - **文献综述覆盖**：45篇文献，跨认知科学、AI、程序语言领域，涵盖2000-2021年代表性工作
  - **理论基础**：形式语言理论、Kolmogorov复杂度、最小描述长度、贝叶斯程序学习、组合逻辑
  - **应用案例**：Omniglot手写字符学习、Bongard视觉推理、数字概念网络、抽象视觉概念（ABA/Ring规则）
  - **研究空白**：两种范式的结合（概率+组合逻辑）、表示与算法的纠缠、跨领域概念学习
- **技术价值**：理论综述，为理解AI概念学习和程序合成提供认知科学视角，与神经符号AI、可解释性相关

### 111. 指令蒸馏：文本指令作为视觉示例

- **原标题**：Instruction Distillation: Text Instructions as Visual Examples
- **作者**：Hardik Jindal, Soumyabrata Pal, Sayak Ray Chowdhury
- **日期**：2026-08-27
- **类型**：学术论文
- **来源**：arXiv:2608.28696
- **译文**：[works/arxiv-2608-28696-translation.md](../works/arxiv-2608-28696-translation.md)
- **原文**：https://arxiv.org/abs/2608.28696
- **核心创新**：
  - **指令蒸馏方法**：用 MLLM 自身为每张训练图像生成结构化文本指令，在推理时替代图像作为上下文示例
  - **逐图像生成**：为每张图像（而非每个类别）生成指令，保留类内视觉多样性，每条指令包含通用外观线索、判别性特征、常见混淆点
  - **推理成本优化**：每条指令约 95 token vs 每张图像约 550 token，在 K=5 时减少 2.9× token、降低 3.3× 推理延迟
  - **准确率保持或提升**：在 7 个细粒度分类基准上，K=1 时匹配或超越图像 ICL，EuroSAT 上获得 +57.9% 增益
  - **混合配置互补性**：P3（图像为主+指令辅助）和 P4（指令为主+图像辅助）证明视觉和文本 ICL 信号互补
  - **系统性实验**：2 个 MLLM 主干（Gemma-3-4B-IT, Qwen2.5-VL-7B）× 7 个数据集 × 5 种推理配置（P0-P4）
  - **可扩展性**：指令 ICL 可扩展到 K=25，在图像 ICL 于 K=5 耗尽的 token 预算内
- **技术价值**：多模态 LLM 推理优化新方向，通过离线指令生成降低在线推理成本，兼顾效率与准确率

### 112. 面向自然语言形式化的分层一致性蒸馏

- **原标题**：Stratified Consistency Distillation for Natural Language Formalization
- **作者**：Zhichao Hou, Ferhat Erata, Joe Lilien, MohamadAli Torkamani
- **日期**：2026-08-31
- **类型**：学术论文
- **来源**：arXiv:2608.30258
- **译文**：[works/arxiv-2608-30258-translation.md](../works/arxiv-2608-30258-translation.md)
- **原文**：https://arxiv.org/abs/2608.30258
- **核心创新**：
  - **分层一致性蒸馏（SCD）**：基于语义等价性聚类和熵分层的知识蒸馏策略，将前沿 LLM 的逻辑翻译能力迁移到小型模型
  - **符号语义熵**：扩展语义熵概念到符号推理，通过 Z3 求解器验证逻辑等价性进行聚类，熵水平决定伪标签选择策略
  - **三层选择策略**：低熵用多数投票、中熵用 LLM-as-a-Judge、高熵进行合一或弃权，根据不确定性分配监督信号
  - **合成数据生成**：从策略文档自动提取规则，生成自然语言-SMT-LIB 训练对，无需人工标注
  - **性能提升**：FOLIO 数据集 Pass@10 从 21.875% 提升至 55.208%，超越 14B 参数基线，推理延迟降低 4 倍
  - **评测体系**：二元等价性检查（Z3）+ 连续相似度评分（Egglog 反合一），全面评估逻辑翻译质量
- **技术价值**：神经符号推理与知识蒸馏结合，为自然语言形式化验证提供可扩展方案，探索 LLM 在形式化逻辑领域的应用

### 113. 超越语言的推理：潜在思维链推理综述

- **原标题**：Reasoning Beyond Language: A Comprehensive Survey on Latent Chain-of-Thought Reasoning
- **作者**：Xinghao Chen, Anhao Zhao, Heming Xia, Xuan Lu, Hanlin Wang, Yanjun Chen, Wei Zhang, Jian Wang, Wenjie Li, Xiaoyu Shen
- **日期**：2026-08-31
- **类型**：学术综述论文
- **来源**：arXiv:2505.16782v3
- **译文**：[works/2505-16782-translation.md](../works/2505-16782-translation.md)
- **原文**：https://arxiv.org/abs/2505.16782
- **核心内容**：
  - **潜在思维链（Latent CoT）范式**：将推理过程从显式语言token转移到连续潜在空间，解决传统CoT的表达冗余性和语义瓶颈问题
  - **系统分类体系**：首个统一的Latent CoT分类法，分为token层面水平方法（§3）和layer层面垂直方法（§4）两大类
  - **Token层面方法**：表示初始化（隐藏状态/加权嵌入/特殊向量）、模型优化（预训练/后训练：SFT与RL）、推理探索（序列扩展/并行扩展）
  - **Layer层面方法**：通过循环应用层实现"思考后说话"机制，分为编码器型（RELAY、HRM）和解码器型（CoTFormer、Huginn等）
  - **代表性方法综述**：涵盖50+篇相关论文，包括Coconut、CODI、LatentSeek、System-1.5 Reasoning、PCCoT、KaVa等
  - **性能与效率对比**：表1总结代表性方法在GSM8K上的准确率与计算效率（token数、前向传递次数）
  - **内部机制分析**：行为观察（深度计算vs模型规模）、实证分析（隐藏状态动态）、理论分析（推理容量）
  - **应用场景**：多模态推理与生成（Heima、LatentLM）、信息检索与推荐（SSR、ReaRec）、其他领域（辩论、情感识别、自动驾驶）
  - **挑战与未来方向**：训练不稳定性、泛化困难、可解释性缺失；未来探索替代架构、训练方法、智能体系统
- **技术价值**：首个系统性Latent CoT综述，填补大模型推理技术空白，为该领域提供完整的方法论框架和研究路线图

### 114. 触发思维链：通过大语言模型中的潜在特征干预

- **原标题**：Triggering Chain-of-Thought via Latent Feature Interventions in Large Language Models
- **作者**：Zhenghao He, Guangzhi Xiong, Bohan Liu, Sanchit Sinha, Aidong Zhang（弗吉尼亚大学）
- **日期**：2026-01-12（v1）/ 2026-08-31（v2）
- **类型**：学术论文
- **来源**：arXiv:2601.08058
- **译文**：[works/arxiv-2601-08058-translation.md](../works/arxiv-2601-08058-translation.md)
- **原文**：https://arxiv.org/abs/2601.08058
- **代码**：https://github.com/Zhenghao-He/LatentCoT
- **核心创新**：
  - **根本问题**：证明 CoT 提示并非触发多步推理的唯一机制，只是激活潜在推理能力的途径之一
  - **两阶段框架**：用 SAE 稀疏特征将激活分解为解耦潜在特征，通过差分分析（CoT vs 直接提示的 |Δz|）发现候选特征，再加性干预进行因果验证
  - **稀疏引导优于稠密引导**：SAE 稀疏特征引导在所有模型上显著优于稠密引导（dense steering），Qwen3 上稠密引导完全失效而稀疏引导大幅提升（34.5%→60.0%），凸显解耦表征必要性
  - **首生成步单特征引导**：仅引导 1 个或少数特征即可在直接提示下诱导推理，接近 CoT 准确率且输出更短（LLaMA-3.1-8B GSM8K：Direct 24.5% → Steered 73.3% vs CoT 79.3%）
  - **残差注入方案**：注入解码引导表征与原始重构之差，规避 SAE 重构偏差，实现局部化干预
  - **抑制实验的因果证据**：抑制 top-25 特征使 CoT 性能大幅下降（GSM8K 61.1%→12.1%，BBH 98.8%→62.8%），且生成长度不坍缩——证明长文本生成不等于可靠推理
  - **与措辞/格式无关**：pseudo-CoT（只模仿格式不推理）激活低于直接提示，跨提示（Think/Explain/Solve carefully）泛化一致
  - **模式信号诠释**：特征激活与"是否进入推理模式"强相关（point-biserial r=0.14, p=0.006），与答案正确性无关——引导是触发开关而非质量精炼
  - **跨数据集部分共享**：从 GSM8K/GPQA/BBH 独立识别的特征集 Jaccard 重叠 0.09–0.28，GPQA 特征可迁移到 GSM8K/BBH 但无法提升 GPQA 本身
  - **系统验证**：6 个模型（LLaMA-3/Qwen-3/Gemma-3，最高 70B）× 3 基准（GSM8K/GPQA/BBH），并扩展到 DeepSeek-R1-Distill-Llama-8B（GSM8K 36.8%→74.8%）
- **技术价值**：A+ 级（首次用 SAE 稀疏特征因果触发 CoT 推理，直接回答"CoT 是否唯一机制"这一根本问题，因果证据链完整，填补仓库"SAE 可解释性 × 推理机制"盲区，与 #113、#7 呼应）

### 115. 智能体式思维链引导：面向高效且可控的大语言模型推理

- **原标题**：Agentic Chain-of-Thought Steering for Efficient and Controllable LLM Reasoning
- **作者**：Yu Xia, Zhouhang Xie, Xin Xu, Byungkyu Kang, Prarit Lamba, Xiang Gao, Julian McAuley（加州大学圣地亚哥分校 / Intuit）
- **日期**：2026-06-02（v1）/ 2026-08-30（v2）
- **类型**：学术论文（EMNLP 2026 Findings）
- **来源**：arXiv:2606.03965v2
- **译文**：[works/arxiv-2606-03965-translation.md](../works/arxiv-2606-03965-translation.md)
- **原文**：https://arxiv.org/abs/2606.03965
- **代码**：https://github.com/Andree-9/ACTS
- **核心创新**：
  - **策略级推理引导**：把高效推理的控制面从"全局长度控制"升级为逐步引导"模型如何思考"——控制器智能体在推理时逐步引导冻结推理器，动作为高层推理策略 + 自由形式引导短语
  - **MDP 形式化**：将预算约束下的推理引导建模为马尔可夫决策过程（状态 = 引导历史，动作 = (策略, 引导短语)，奖励 = 正确性 × 预算利用）
  - **合成引导轨迹**：从 OpenR1-Math + DeepSeek-R1 轨迹分割步骤、用 Qwen3-32B 标注策略并抽取开头短语，构造 17,277 条引导轨迹（多预算增强）
  - **两阶段训练**：行为初始化 SFT（4B 控制器）→ 预算条件奖励塑形 GRPO，非对称惩罚过度思考与过早终止
  - **异步双服务推理**：控制器与推理器作为独立 SGLang 服务器异步通信，吞吐接近直接推理（Qwen3-8B 上相差 1% 以内）
  - **高效可控**：3 推理器 × 5 基准，Qwen3-8B 上仅落后 Vanilla 0.2–2.7 点而省 20–37% token；预算扫描给出平滑单调的准确率—token 权衡
  - **可解释节省**：DeepSeek-R1-7B 上 28% 节省来自"挽救"（错→对），Qwen3-8B 上 42% 来自"缩短"，退化 <5%
  - **跨模型/领域泛化**：仅用 DeepSeek-R1 数学轨迹训练的控制器，无需再训练即可迁移到 Qwen3-8B、GPQA 科学问答、Llama-3.1-Nemotron-Nano-8B
- **技术价值**：A 级（提出"策略级推理引导"这一新的控制面，MDP 建模 + 合成轨迹 + SFT + GRPO 方法闭环，实验充分、工程可复现，填补仓库"推理时策略级控制 × 预算感知高效推理"盲区，与 #113/#114 的潜在推理视角互补）

### 116. Prefilling-dLLM：面向扩散语言模型长上下文推理的预测性预填充

- **原标题**：Prefilling-dLLM: Predictive Prefilling for Long-Context Inference in Diffusion Language Models
- **作者**：Jing Xiong, Qi Han, Shansan Gong, Yunta Hsieh, Boyuan Zheng, Chengyue Wu, Chaofan Tao, Chenyang Zhao, Ngai Wong（香港大学 / 密歇根大学安娜堡分校 / LMSYS Org）
- **日期**：2026-06-09（v1）/ 2026-08-29（v2）
- **类型**：学术论文（EMNLP 2026 主会）
- **来源**：arXiv:2606.10537v2
- **译文**：[works/arxiv-2606-10537-translation.md](../works/arxiv-2606-10537-translation.md)
- **原文**：https://arxiv.org/abs/2606.10537
- **代码**：https://github.com/menik1126/Prefilling-dLLM
- **核心创新**：
  - **预填充-解码分离引入 dLLM**：首个把 AR 服务中的 PD 分离范式系统性迁移到扩散语言模型的免训练框架——前缀一次性分块预填充并缓存 KV，解码时复用，消除每个去噪步对整个前缀的重复编码
  - **预测性块检索**：把前缀切成 N 个块（块内注意力，块间独立可并行），用自信息分数（查询窗口在块条件下的 NLL）+ 伪标签分数（单遍去噪得到的初步响应估计）等权组合为预测性分数，选 top-K 块参与解码
  - **块内 token 稀疏**：按查询与块 token 的双向注意力累积权重驱逐，每块保留 top-B 个 KV 条目（B=512）
  - **复杂度下降**：从 $O((L_p+L_q+L_d)^2\cdot T)$ 降至 $O(N(C+L_q+|m|)^2+(L_d^2+KC)T)$；8K–32K 上下文取得 9.1×/16.1×/28.0× 端到端加速，32K、输出 256 时达 42.1×
  - **块级 BOS 作为周期性注意力锚点**：每块前置 BOS token 把注意力质量均匀分布到整个上下文，消除 lost-in-the-middle 现象，且不退化为注意力汇聚点（BOS 仅吸收 0.30–0.59%，远低于 AR 的 20–60%）
  - **Split-S 并行注意力核**：解码时把选中后的 KV 序列切成 S 个计算分片并行执行、log-sum-exp 归并，取得 5.8–10.2× 加速
  - **实验**：LongBench 超最强基线 Fast-dLLM v2 达 2.93 分（16 个子任务 9 个最佳）；InfiniteBench（>128K）43.62 vs 30.32；解码延迟恒为 ~0.86s，预填充随输入增长（8K 1.66s / 32K 4.14s）
  - **诚实的局限**：静态块选择对聚合型摘要弱于 BM25；InfiniteBench KV 检索对 dLLM 与长上下文 AR 基线均全零；FlexAttention 缺分页内存管理；仅 Dream-7B/UltraLLaDA 英文基准
- **技术价值**：A 级（首个把 PD 分离系统引入 dLLM 的免训练框架，方法—复杂度—加速数据—机制发现闭环，代码开源可复现，填补仓库"扩散语言模型 × 长上下文 × PD 分离"盲区，与 #5 CoSA、#83 GRKV 等稀疏注意力/KV 缓存条目互补）

### 117. 掩码蒸馏：将思维链内化进语言模型

- **原标题**：Masked Distillation: Internalizing the Chain-of-Thought in Language Models
- **作者**：Durgesh Kalwar, Vardhan Palod, Subbarao Kambhampati（Arizona State University）
- **日期**：2026-06-18（v1）/ 2026-08-29（v2）
- **类型**：学术论文
- **来源**：arXiv:2607.22629v2
- **译文**：[works/arxiv-2607-22629-translation.md](../works/arxiv-2607-22629-translation.md)
- **原文**：https://arxiv.org/abs/2607.22629
- **核心创新**：
  - **问题动机**：大推理模型（LRM）的中间 token（思维链）主导延迟、内存与服务成本，但最终答案正确性与轨迹正确性无因果联系、轨迹长度也不反映问题复杂度——能否把这些中间计算内化进模型参数，使其直接作答？
  - **掩码蒸馏（masked distillation）**：学生 LLM 仅在问题条件下预测解答 token，推理教师则以「问题 + 自身 CoT 轨迹」为条件对学生的输出提供反馈；损失为在学生采样 token 上计算的反向 KL 散度
  - **两种设定**：自蒸馏（同一模型思考模式当教师、非思考模式当学生）与双模型（较大推理教师监督较小的非思考学生）
  - **α-后缀脚手架**：学生内化教师中间轨迹的 (1−α) 前缀、推理时生成剩余 α 后缀及解答，在「完全内化」(α=0) 与「不内化」(α=1) 之间插值，给出准确率–推理成本的可调权衡轴
  - **任务依赖性结论**：完全内化的成败取决于任务与学生预训练先验暴露——GSM8K 成功（61.0%→76.0%，教师 87.9%，token 减 6.5×），Countdown 失败（41.7%，低于基础学生 56.2%）
  - **脚手架弥合差距**：Countdown 自蒸馏 α=0.3 把准确率从 41.7% 提到 86.2%，基本追平教师 87.3%，推理 token 比非掩码变体少约 1.3×
  - **OOD 泛化**：目标范围偏移下干净迁移；搜索深度偏移下自蒸馏带脚手架变体（α=0.5，32.8%）优于非掩码基线（25.7%）
  - **训练目标重要**：反向 KL 能利用教学 token 脚手架（34.08%→67.25%/65.04%），SFT 不能（38.4%/38.5%/30.8%）
  - **实验**：Qwen3-1.7B/4B 教师 × Qwen2-0.5B-Instruct 学生，GSM8K/Countdown 两域，2×H100，verl + vLLM，LoRA（r=64）
- **技术价值**：A 级（把「思维链内化」从概念推进为可操作方法学：掩码蒸馏框架 + α-后缀权衡轴，2 域 × 2 设定 × 5 个 α 的受控实验，训练细节可复现，填补仓库「推理优化 × 知识蒸馏」交叉的方法学实证盲区，与 #102 轨迹级潜在蒸馏、#113 潜在思维链推理综述互补）

### 118. 停止向量：将因果 steering 干预内化以实现高效推理

- **原标题**：The Halt Vector: Internalizing a Causal Steering Intervention for Efficient Reasoning
- **作者**：Dylan Jayabahu（University of Waterloo）、Tinuade Adeleke（Independent Researcher）
- **日期**：2026-08-28
- **类型**：学术论文
- **来源**：arXiv:2608.28859v1
- **译文**：[works/arxiv-2608-28859-translation.md](../works/arxiv-2608-28859-translation.md)
- **原文**：https://arxiv.org/abs/2608.28859
- **核心创新**：
  - **问题动机**：推理模型在已知答案后仍继续生成长思维链。在 DeepSeek-R1-Distill-Qwen-7B 上，思维链长度约为「答案概率收敛点」的 2.24 倍（中位 3,700 vs 1,650 think token），且每题可移除的冗余各异，全局长度惩罚无法解决
  - **停止向量（halt vector）**：第 18 层用均值差方法构造的线性方向，因果检验表明其 steering 强度是停止执行器（长度相关 ρ=−0.82），而复现的价值轴 [^15] 对照平坦（+0.09），据此把「如何停止」（因果执行器）与「何时停止」（强制作答点 $B_{\text{end}}$）解耦
  - **内化的关键机制**：直接最大化沿该方向的标量投影会破坏冻结下游读取器依赖的**轴外维度**、反而使生成变长 43% 且准确率跌至 0.57；正确做法是**重建整个被 steering 后的激活并把轴外维度钉在自然值上**（$h^*(t)=h_{\text{base}}(t)+s(t)\cdot(\alpha/100)\lVert\bar h\rVert\hat u$），据此上升为内化 steering 干预的通用配方
  - **轻量拟合**：仅 24 个问题、无需强化学习，LoRA（仅注意力，层 0–18）、损失权重 1、种子 17、12 epoch
  - **泛化与自适应**：五个留出基准（goldilocks 留出集/AMC/AIME24/AIME25/MATH500）零样本减少 20–24% 思考量且准确率基本持平；裁剪量与每题自身冗余的相关性达 0.70（恒定裁剪对照 0.11），即按题自适应
  - **修复终止病态**：基础模型常跑到 16k 上限不终止且随难度增长，重建把 AIME 不终止率从 31–38% 降到 6–9%（解码时置信度钩子反而加剧该问题）
  - **系统性负面结果**：附录 A 用 GRPO 长度惩罚、每问题饱和预算、SFT、SimPO、DPO、boundary-weighted SFT 证明结果级奖励/模仿/偏好优化均只能修剪长尾，并提出「分布内闸门」——新方法须先在自身训练问题上以保持准确率的方式缩短
  - **诚实定位**：作者明确不主张在原始压缩–准确率权衡上击败 DLER/DEER，贡献在机制与无运行时开销的部署形态
- **技术价值**：A 级（把可解释性发现落成权重干预，提出「全向量重建 + 轴外钉住」通用配方并系统给出失败模式；附录含 20 张表、完整负面结果与可复现细节，填补仓库「可解释性 × 推理效率」交叉盲区，与 #117 掩码蒸馏、#113 潜在思维链推理综述、#102 轨迹级潜在蒸馏互补）

### 119. 从 AGI 到 ASI

- **原标题**：From AGI to ASI
- **作者**：Tim Genewein、Matija Franklin、Alexander Lerchner、Laurent Orseau、Samuel Albanie、Adam Bales、Cole Wyeth、Stephanie Chan、Iason Gabriel、Joel Z. Leibo、Allan Dafoe、Marcus Hutter、Thore Graepel、Shane Legg（Google DeepMind）
- **日期**：2026-06-10
- **类型**：研究报告（立场 / 研究议程）
- **来源**：arXiv:2606.12683v2
- **译文**：[works/from-agi-to-asi-translation.md](../works/from-agi-to-asi-translation.md)
- **原文**：https://arxiv.org/abs/2606.12683
- **核心创新**：
  - **性质与定位**：DeepMind 官方立场 / 研究议程报告（非实验论文），工作假设为「对齐将被解决到足够程度」以聚焦技术轨迹
  - **形式化锚点**：用 Legg-Hutter 智能分数与 Universal AI / AIXI 框架，把 AGI（中位人类水平）与 ASI（超越大型人类专家群体）置于同一智能连续谱；ASI 非全知全能，受物理 / 复杂度理论 / 逻辑极限约束
  - **数字智能优势**（表 1）：I/O 速度、内部处理速度、工作记忆、基质无关性、无损复制、经验高带宽共享——均随算力放大
  - **四条 AGI→ASI 路径**（表 3）：①规模扩展（算力 / 模型 / 数据）②算法范式转移 ③递归自我改进 ④多智能体协调与群体能动性涌现；路径互不排斥、可并行
  - **六类瓶颈与摩擦**（表 4）：数据墙、经济与自然资源需求增长过快、神经范式不足、研究变难、抽象壁垒（+具身瓶颈）、蓄意放缓 / 监管 / 社会反弹；逐一讨论对冲因素
  - **递归改进四机制**：基因型 / 模因型 / 社会生成型 RSI 与分工；形式化障碍（哥德尔机、迭代放大、可验证程序合成）
  - **ASI 目标与创造力**：工具性趋同、自主性、知识寻求（KS）目标；用 Boden 三层创造力与「爱因斯坦测试」界定变革式创造力
  - **开放研究议程**（7 大主题）：规模瓶颈、定量预测、ASI 基准、递归改进动力学、多智能体缩放定律、超级智能理论基础、AI 安全 / 对齐 / 社会文化
- **技术价值**：A 级（用 AIXI 形式化锚定「后 AGI 世界」的技术轨迹与瓶颈，给出四条路径 + 六类摩擦 + 数十个可检验开放问题；填补仓库「AGI/ASI 与超级智能」顶层框架盲区，与 #101《异质智能》互补——后者聚焦对齐与思维链监控，本篇聚焦后 AGI 技术路径。立场提示：工作假设「对齐会被解决」，结论强调高度不确定、四路径可并行，非共识或预测）

### 120. MetaRSI / RSI²：面向递归自我改进系统本身的元递归自我改进系统

- **原标题**：MetaRSI / RSI2: A Meta-Recursive Self-Improving System for Recursive Self-Improving Systems Themselves
- **作者**：Zihan Tan、Leixin Sun、Zitong Shi 等 31 人（原文未标注机构）
- **日期**：2026-09-06（v1）；2026-09-09（v2）
- **类型**：学术论文（框架 + 实验 + 普查 + 立场论述）
- **来源**：arXiv:2609.06396v2 [cs.LG]
- **译文**：[works/arxiv-2609-06396-translation.md](../works/arxiv-2609-06396-translation.md)
- **原文**：https://arxiv.org/abs/2609.06396
- **核心创新**：
  - **问题诊断**：普查 45 个自我改进系统，69% 以机器可检查目标闭环；22 个领域/55 个闭环中 53 个位于验证器低档位——RSI 的约束是「验证格式」而非学科，由此形成「能力已具备却无循环闭合」的持续损失区
  - **循环内核（loop kernel）**：七阶段循环 Observe→Diagnose→Propose→Validate→Execute→Select→Export，确立「模型提议、确定性代码裁决」的唯一权限边界，并只暴露一个可变对象——提案策略
  - **三个类型化算子（写面互不相交）**：Data-RSI（写数据 $\mathcal{D}$，从执行经验合成经验证记录并标出能力边界）、Harness-RSI（写五槽脚手架，类型化补丁、即时生效、零训练成本）、Model-RSI（写权重 $ heta$，有界训练配方把能力内化进参数）
  - **可组合性**：以「信号新鲜性」一条条件恰好允许六种有序算子对中的五种，每条可采纳边由类型化 Transition Agent-v1 适配器实现；$\mathsf{M}\!	o\!\mathsf{H}$ 边使内化后可退役冗余脚手架条目、归还上下文预算
  - **两轴调度 + 元层**：RSI² 智能体横向决定算子顺序、纵向改写各算子提案策略；MetaRSI² 智能体在每个改进轮次完成后修订调度策略本身
  - **实验**：目标模型 Qwen3.5-35B-A3B 自举、无外部教师；在 Terminal-Bench 2.1、SWE-bench Pro、GPQA-D-hard100、AIME 上平均 +10.9，较最强固定顺序组合 +3.6；六个前沿模型走 Harness 路线自举 +5.6～+9.2；五轮元更新使后继「改进器」更强（+26.2 vs +20.7）
  - **五条 RSI 定律**：验证而非能力设定前沿；自我知识会过期、重述是速率限制；能力与基底无关但成本不是；信任由不可写入之物度量；没有循环创造能力、增益都是引入的
  - **立场与产物**：进步的单位是循环而非模型；开源 RSI-Harness 脚手架运行时与基因组格式（正文未附仓库链接）
- **技术价值**：中高（在框架与普查层面创新：把数据/脚手架/权重统一为一个可调度、可组合、可审计的循环，给出验证器阶梯与五条可证伪定律，并系统论述「放大器不是来源」的边界；与 #119《从 AGI 到 ASI》的「递归改进」章节、#101《异质智能》互补。**可信度提示**：31 位作者均未标注所属机构，目标模型与 RSI-Harness 开源声明不可独立核验，普查统计不可复现，宜按「高主张、低可核验」的框架性预印本对待）

### 121. Mie 光学计算

- **原标题**：Mie Optical Computing
- **作者**：Vsevolod Kleshchenko、Vladimir Igoshin（ITMO University，俄罗斯圣彼得堡）；Costantino De Angelis（University of Brescia，意大利）；Mihail Petrov（ITMO University & University of Brescia）
- **日期**：2026-08-22（v1）；2026-09-14（v2）
- **类型**：学术论文
- **来源**：arXiv:2608.21891v2 [physics.optics]
- **译文**：[works/arxiv-2608-21891-translation.md](../works/arxiv-2608-21891-translation.md)
- **原文**：https://arxiv.org/abs/2608.21891
- **核心创新**：
  - **架构主张**：整个可训练光学变换集中于单一 Mie 散射体，T 矩阵（矢量球谐基下的模态耦合矩阵）承载全部权重，取代级联衍射层（DNN）的分布式架构；T 矩阵自由参数 ~4n_max⁴ ∼ 4(ka)⁴，单层衍射像素密度 ~1/λ²，单散射体参数密度高出 ~ (ka)²，波长量级粒子（a~λ/2）即达两个数量级
  - **实验**：相位编码 MNIST 分类（远场/近场散射强度），n_max=20、NA=0.9 时测试准确率 ~90%，与单层 ANN（~7.8×10³ 参数）相当；近场检测可实现片上集成
  - **物理约束分析**（本文核心洞察）：互易性使自由参数减半、性能影响轻微；无源性（‖S‖₂≤1）标称参数量不变却显著降低准确率——谱约束封死了任意放大与类间非无源模态混合；同时有界增益抑制扰动放大、提升参数噪声鲁棒性；轴对称使参数降至 ~n_max³ 量级
  - **物理可实现性**：用不变嵌入 T 矩阵方法（IITMM）对轴对称像素化无吸收介电粒子（Im ε=0）做逆向设计，84% 准确率；准确率仅在 δλ/λ≈2.1×10⁻² 窄谱带内可用（谐振特性），作者自述非制造就绪设计
  - **应用视角**：全部计算可在近场域完成，近场信道数显著多于远场，可直接耦合片上光子电路；但并未规避整个输入-处理器-输出系统的衍射/通信厚度下界
- **技术价值**：中（紧凑型光神经网络架构原理验证：单散射体 T 矩阵 + 参数密度标度论证 + 无源性谱约束机制分析 + IITMM 逆向设计闭环；MNIST 为入门基准、物理设计依赖窄谱带与精细像素化，工程成熟度有限；与 #47 集成光子学传输中计算、#66 100 波长并行光计算、#67 光子芯粒、#68 量子光学神经网络同属光计算簇，填补「单散射体紧凑架构 + 物理约束对性能影响」子盲区）

### 122. 面向张量内核的可重定向编译：基于统一布局抽象

- **原标题**：Retargetable Compilation for Tensor Kernels via a Unified Layout Abstraction
- **作者**：Likai Ma、Renze Chen、Tianqi Li、Yuhao Luo、Youwei Xiao、Size Zheng、Xiuhong Li、Yun Liang（北京大学；Xiuhong Li 兼属 Infinigence-AI）
- **日期**：2026-11-10
- **类型**：学术论文（编译器系统 + 形式化 + 三后端实测）
- **来源**：arXiv:2611.13741v1 [cs.PL]
- **译文**：[works/arxiv-2611-13741-translation.md](../works/arxiv-2611-13741-translation.md)
- **原文**：https://arxiv.org/abs/2611.13741
- **核心创新**：
  - **问题定义**：硬件专用指令（VNNI / HMX / MMA）对操作数施加**指令可见布局**要求——片段存哪里、维度怎么组织、元素如何分布到并行单元。它不在算术语义里，却决定操作数是否**合法**（而非仅仅快慢），且换后端就要重新推导
  - **布局代数**：目标建模为 𝒯 = (L, M, I, R)；张量布局是逻辑轴**因子**到硬件轴（并行层级 × 内存空间）的单射映射，指令操作数只声明约束其所观察因子的**部分映射**。因子化使表达力细于整轴置换，可刻画 HMX「行对交错 + 块内列 + 归约轴块」这类顺序
  - **最小边界约束（命题 4.7/4.8）**：同一张量所有被绑定用途的要求合取为 C_t，绑定合法 ⟺ C_t ⊆ Λ_T(t)；并集构造使其**与顺序无关且单调**，因而能在指令绑定搜索中做可靠剪枝
  - **修复即可行性检查（定义 4.9）**：插中间张量 t′ 把冲突拆成两条各自兼容的边界，可行性判定只涉及两个张量的小模型，而不是整张程序图
  - **两阶段流水线**：①建立可行性——枚举算术等价指令、按「引入多少修复」定代价、按需插入最便宜的目标侧修复；②在可行空间内优化——e-graph 重写（Commute / Fusion / Identity / Hoist）消除冗余转换，再用 0-1 整数规划全局指派轴映射，并保持布局一路下沉到代码生成
  - **重定向成本**：ISA 事实全部写在目标侧指令描述里（硬件层次数十行、每条指令不足十行），核心代数与求解器不变
  - **性能**：x86 相对 oneDNN 2.17×（矩阵 1.91× / 标量 2.55×），相对 MISAAL / Hydride 5.08× / 5.13×；Hexagon 相对 QNN 3.78×、相对 MISAAL / Hydride 4.53× / 4.58×；A100 FP16 MHA 相对未融合 PyTorch 5.04×、TF32 GEMM 达 cuBLAS 的 97%。机制层证据：x86 布局处理指令数为 Hydride 的 1/17.1 与 1/51.4（74–91% 被标量化），Hexagon 量化 Add/Mul 为 1/85.8 与 1/71.9
  - **边界与局限**：端到端（Qwen3-0.6B 单批单步解码）在序列 1024 时仅 QNN 的 0.87×，到 8192 才 2.77×；Int8 GEMM 与厂商路径持平（1.08×）；Hexagon 的 MatMul+Bias+ReLU+MatMul 被拆成两个内核并物化中间结果，跨边界收益为零；参差域与数据依赖访问关系不在形式化范围内，XOR swizzling 等跨轴优化显式交给后端
- **技术价值**：A 级（首次把「跨后端指令布局要求」形式化为可求解、可剪枝的约束系统，并以命题 4.7/4.8 支撑绑定搜索的可靠剪枝——方法论层面的贡献而非工程堆叠；三块真实硬件实测 + 指令级归因 + e-graph 消融，可复现信息完整。填补仓库「编译器与内核生成」脉络中「操作数布局合法性如何统一表达」的空白，与 #91 Nova、#107 MaxKernel、KernelFoundry、RTL→TAIDL 互补）

### 123. 揭开 NVIDIA 剖析器隐藏的信息：快速准确的 GPU 解析性能建模

- **原标题**：Exploiting What NVIDIA Profilers Hide: Fast and Accurate Analytical GPU Performance Modeling
- **作者**：Ziwen Wang、Qi Luo、Kunlin Li、Changxi Liu（通讯）、Dongsheng Wang（清华大学）、Yun Chen（通讯）（主体为香港科技大学（广州））
- **日期**：2026-11-10
- **类型**：学术论文（剖析工具 + 解析性能模型 + 九卡实测）
- **来源**：arXiv:2611.13762v1 [cs.AR]
- **译文**：[works/arxiv-2611-13762-translation.md](../works/arxiv-2611-13762-translation.md)
- **原文**：https://arxiv.org/abs/2611.13762 · [HTML](https://arxiv.org/html/2611.13762v1)
- **核心创新**：
  - **观察**：换硬件配置时 warp 的停顿并非全都改变——**固定延迟停顿**（等流水线/共享内存结果、等分支目标）保持不变，**排队停顿**（warp 在 SM 内流水线排队、请求在 L2 切片与 DRAM 通道排队）随该单元承受的压力变化。实测：SiLU 内核固定延迟停顿 3.5→3.7 cycles/指令几乎不变，访存排队停顿 11.8→3.8 大幅变化（114 vs 16 SM）
  - **压力不均的证据**：64 SM 下 QKV 的 FP8 GEMM 内核 114 个 CTA 无法均分，50 个 SM 忙 1.8× 于其余 14 个；40 SM 下两个 L2 分区有 8/32 个 SM，40 个切片请求量是另 40 个的 3.98×
  - **UnitSight（工具层发现）**：CUPTI 的 `CounterData` 其实**已经保存了每个单元的计数器值**，是 NVPerf 的 Evaluator 在报告前聚合掉了。UnitSight 按「头部 / 段 / 块 / 记录」四级布局，用 counter hash + 偏移定位，取 value 字段在初始化与读回两个时刻的 **XOR** 还原单元级值；并用 Catalog（H100 覆盖 2,785 原始计数器 / 约 236,000 指标）替代闭源 Resolve，用 Decoder 替代 Evaluator
  - **内核内 PM 读取**：PTX `%pm0`–`%pm7` / SASS `SR_PM0`–`SR_PM7` 直读计数器；PM0–PM3 为 SMSP 级（读到自己 SMSP 的值）、PM4–PM7 为 SM 级，用 `CS2R` 夹住代码区间即可做区间级剖析——CUPTI 与 NCU 都不具备
  - **ForeSight（模型层）**：一次剖析（𝒞₀）→ CTA 派发重放（𝒞₁，模拟块调度器、按 IPC 求下一事件）→ 每事件解排队模型。发射间隔分解 τ = d^fix + d^SFU + Σ*k τ_k + b + m；SM 内排队用**均值分析（MVA）**求解，屏障停顿用 w 个正态变量最大值的期望（式 3），访存延迟 R_s = L*{0,s} + Σ*k v*{s,k}·q_k 与 SM 模型互相依赖，用**不动点法 + 牛顿法**联立
  - **结果**：9 卡 4 代架构、50 个负载（47 个 vLLM 算子 + 3 个微基准），跨 SM 数 / 频率 / MIG / 跨卡四类配置。kernel 级 MAPE **8.3%**（最佳基线 Habitat 14.1%），单卡 4.7%（H20）–11.9%（RTX 5090），最差配置不超过 23.1% 而所有基线最差都超 43%；vLLM 端到端 Llama-3.1-8B **MAPE 2.0%**（基线 14.3%–137%）；单 CPU 核预测中位 26 s，比 Accel-Sim（1272 s）快 **49×**，比 GCoM / AMALI 快 1.6× / 4.2×
  - **DSE 案例**：180 个 H20 派生配置（32–128 SM、10–60MB L2、4–6 HBM stack），找到 4 stack + 10MB L2 + 104 SM，性能/成本 **1.78×**（1.33× 吞吐、0.747× 成本）；L2 从 60MB 减到 10MB 吞吐几乎不变（≤0.1%）而成本降 8–14%
  - **边界与局限**：`𝒞₀→𝒞₁` 依赖 NVBit 记录的地址与指令序列，跨微架构（非同一 ISA 家族）未验证；基线对比做了能力裁剪（Accel-Sim/GCoM/AMALI 不支持 Blackwell，Wang and Chu 只支持频率），只在各自支持范围内比较；warp 特化内核里普通指令几乎不在 SM 内排队（0.9%）才使得能用「只重算访存排队」的简化；UnitSight 依赖 NVPerf 内部布局（版本敏感），且原文未放出代码仓库
- **技术价值**：A 级（换了一层抽象：把「每次停顿都要在目标配置上重估」拆成「固定延迟复用实测 + 排队按单元压力重算」，并用 NVPerf 聚合这一机制性发现同时换来更好的剖析器与更准的模型；证明链完整——可验证的观察 → CounterData 逆向 → 公式与求解方法 → 9 卡四类配置实测 → 单元级归因抽查 → DSE 案例。填补仓库「跨硬件配置性能预测」空白，与 #92 Sim-FA（模拟器路线、单卡、不跨配置）、#71 Eidola（多 GPU 通信建模）互补；对推理系统工程的意义是：换卡/换 MIG 切片/降频前就能估出性能与成本，不必先跑仿真）

### 124. 揭开现代 NVIDIA GPU 的存储层次：面向精确模拟

- **原标题**：Uncovering the Memory Hierarchy of Modern NVIDIA GPUs for Accurate Simulation
- **作者**：Ziwen Wang、Jiapeng Zhou、Changxi Liu（通讯）、Dongsheng Wang（清华大学）、Yun Chen（通讯）（主体为香港科技大学（广州））
- **日期**：2026-11-10
- **类型**：学术论文（微体系结构逆向工程 + 周期级模拟器保真度）
- **来源**：arXiv:2611.13860v1 [cs.AR]
- **译文**：[works/arxiv-2611-13860-translation.md](../works/arxiv-2611-13860-translation.md)
- **原文**：https://arxiv.org/abs/2611.13860
- **核心创新**：
  - **SASS 级方法学**：CUDA/PTX 的编译器优化会重排指令、改寄存器分配，模糊真实延迟；NVIDIA 不提供官方 SASS 汇编器，作者扩展 `cuAssembler`（ELF 解析器 + packer 适配新 cubin）从 Ampere SM86 打通到 Hopper SM90。显式控制码（scoreboard `W0` 分配 / `B0` 等待）把访存依赖串行化，`SR_CLOCKLO` 夹出周期级延迟，固定指令流保证确定的代码足迹
  - **L1 数据缓存**：4 个切片 × 128 个 4 路组，由虚拟地址 `b7`–`b36` 的 XOR 散列索引（式 1 给出 $I_0$ 的位映射），512 个组与 512 个切片/组对一一对应（15,873 个地址验证）。**标签–数据不对称**：标签阵列固定覆盖 256 KiB，数据阵列随 SMEM 增大而缩小（默认仅 217 KiB，存在 32 KiB 隐式 SMEM 预留，L1+SMEM 恒为 249 KiB，比标称少 7 KiB），数据阵列先满就触发**跨组驱逐**（13,500 次重复：牺牲组逐次变化，最先填充的 27 组被选中频率约为最后 27 组的 2.5 倍）。替换策略为 **SLRU**：新行入试用段、重访问即提升入保护段（至多 2 行）、溢出时保护段 LRU 行降级到试用段 MRU、按最近使用而非访问次数排序
  - **分布式 L2**：用原子竞争反解切片数——1,024 地址全部有序对（$1024^2$）测得 $N_{collide}=12{,}288$，$S=1024^2/N_{collide}=85.333$ 非整数，推断为 7 位逻辑切片空间重映射到 **96 个物理切片**（64 唯一 + 32 个被两个逻辑索引共享，$1/(3/256)=85.333$ 精确吻合），每分区 48 切片、每切片 640 KiB；FBP 分组用 42 SM × 48 切片的去均值相对延迟矩阵做皮尔逊相关聚类，得 6 FBP × 8 切片；跨分区六个 FBP 一一镜像（相关 $>0.95$，恒定偏移约 178 周期）。**式 (1)** 给出完整 7 位路由散列（$p$ / $f_{2..0}$ / $s_{2..0}$，只用 2 MiB 大页内偏移位，因物理地址不可得），**式 (2)** 给出 128→96 重映射（$f_{\log}\ge 6$ 折叠到 $f_{\log}\oplus 6$、$s\oplus 4$），且折叠目标每 128 KiB 轮转（每 384 KiB 均匀）。每缓存组 16 路标准 LRU（16 次冲突必驱逐、900 次随机顺序试验排除伪 LRU）；**组级跨分区一致性**：一致性副本占用同一组而非分散，两分区对应组各自维护独立 LRU 状态
  - **切片约束驱逐集构造**：先按恢复出的切片散列把候选池限制到目标切片，从同分区 SM 测量以避开跨分区一致性干扰——**搜索空间剪掉 93×**（120 MiB 候选池中 983,040 行只有 10,542 行落在目标切片）。这既是工程加速，也构成对散列的验证
  - **常量存储层次**：L0 与 L1 均为 2 KiB、64 B 行、4 路、8 组，组索引 $\text{set\_index}=(\text{offset}/64)\bmod 8$，替换为 **Tree-PLRU**（触碰 $A$ 却驱逐 $C$，排除 LRU）；`MOV` 与 `ULDC` 命中同一物理缓存（互相预热，跨指令驱逐互通），故 IMC 与 DCC 物理统一而 IDC 独立；命中延迟 IDC 25 / DCC 15 / IMC 2 周期。**GCC**（L1.5）由 GPC 内所有 SM 共享且同时存指令：256 B 行、64 组、**8 路、128 KiB**——用指令取指驱逐常量行突破 CUDA 的 64 KiB 限制；混合指令流下替换行为偏离 LRU/FIFO/Tree-PLRU，留待未来工作
  - **四卡参数对照**（表 3）：H20 / H100 / A800 / RTX 4090 在每一级缓存上共享同一组织，只差参数（如 L1 4×128×4 vs 4×64×6）；唯一结构差异是 RTX 4090 只有单 L2 分区，折叠目标每 32 KiB 轮转
  - **模拟器收益**：装入 AccelSim v1.3.0 + Huerta 等人开源扩展，GemAtlas-Bench = 25 个传统负载 + 28 个 LLM 算子（取自 vLLM / PyTorch / FlashAttention-3，按 Qwen3-30B-A3B 配置维度）。总体 MAPE 36.83%（BL）→ 27.58%（BL-Impv）→ 27.36%（+L1D）→ **20.62%（+L2D）→ 20.04%（GemAtlas）**；四卡平均 31.69%→22.24%，LLM 算子 34.04%→23.98%，访存敏感负载 36.33%→20.61%；与硬件皮尔逊相关 0.896→0.974，落在 ±30% 内的负载 34/37→42。消融归因清楚：+L1D 几乎无收益（22/53 个负载 L1 命中率 <10%，另 21 个两种组织都已接近硬件，只有 `polybench-gesummv` 因 16 KiB 步长受益，命中率 86.10%→90.22%）；+L2D 中**切片数**贡献最大（48→96 切片把平均高估从 14.30% 降到 6.87%，MAPE 22.14%）；分区模型再靠跨分区访问解释降到 20.62%（`parboil-stencil` 46% 的 L2 读来自另一分区，误差 −29.3%→−10.9%）
  - **设计启示**：式 (1) 可用于 L2 感知的数据放置（vLLM paged-attention 解码内核消除 99% 跨分区请求，加速 1.10–1.12×）；L1 标签与数据解耦暗示可让一个标签拥有多个 128 B 数据项作为大行，兼顾空间局部性与标签开销
  - **边界与局限**：物理地址不可得，路由散列只恢复到 2 MiB 大页内偏移（低 27 位）；IMC/DCC 缓存的确切物理层级因汇编工具限制无法直接确定（按 2 周期延迟推测在 SM 子分区层）；L1 跨组驱逐的牺牲组选择规则、GCC 的替换策略均未给出，留待未来工作
- **技术价值**：A 级（首个在缓存组粒度上系统逆向现代 NVIDIA GPU 存储层次的完整链条：SASS 级探针 → 位翻转/竞争计数/相关聚类等反解手段 → 式 (1)(2) 的可验证模型 → 装入模拟器量化收益 → 四卡与 53 负载实测。最强之处是解释力：前人在 Volta/Turing 上观察到的「L1 比标称少 7 KiB」「像有 4 个组」「随机驱逐」三个悬案，被「标签–数据不对称 + 跨组驱逐 + 四切片」一次性解释；且切片约束把驱逐集搜索剪掉 93×，方法学可直接复用。填补仓库「GPU 存储层次微体系结构」空白，与 #123（同一课题组，解析性能模型，关注「算得快」）互补——本篇关注「模拟得准」）

### 125. 仅凭参考样本学会推理：面向现代 LLM 后训练的强化对抗学习

- **原标题**：Learning to Reason from Reference Samples Alone: Reinforced Adversarial Learning for Modern LLM Post-Training
- **作者**：Albert Bou、Javier Valdes-Aleman、Jon M. Laurent、Samuel G. Rodriques、Andrew D. White、Michaela Hinks、Siddharth Narayanan（Edison Scientific Inc.）
- **日期**：2026-11-10
- **类型**：学术论文（方法 + 五设定实证 + 人类专家评测）
- **来源**：arXiv:2610.38851v3 [cs.AI] · [HTML](https://arxiv.org/html/2610.38851v3)
- **译文**：[works/arxiv-2610-38851-translation.md](../works/arxiv-2610-38851-translation.md)
- **原文**：https://arxiv.org/abs/2610.38851
- **核心创新**：
  - **问题定义**：高价值领域的共同不对称——高质量答案**容易辨认、容易收集，却难以用可靠奖励打分**。RLVR 只适用于有校验器的任务；冻结权重的 LLM 判别器配评分量表能覆盖更广，但量表难设计且在直接优化下脆弱可套利。此前的对抗式方法要么依赖显式验证器、要么需要专家推理轨迹、要么专注教师蒸馏
  - **RAL 训练循环**：判别器 $D_\phi(x,y)\in[0,1]$ 只吃输入与答案、**永不看推理轨迹**，输出单个受限 token（`A`/`B`），$D_\phi=P_\phi(\texttt{A}\mid x,y)$，交叉熵训练；生成器奖励 $r_{\mathrm{RAL}}=\mathbf{1}[\mathrm{valid}(z,y)]D_\phi(x,y)$，用 GRPO + KL 惩罚更新。每个生成样本配对一条对应参考，判别器批是生成器批的 $1-2\times$；畸形 rollout 奖励为零且**不入判别器训练集**（防轨迹泄漏）
  - **判别器更新闸门**：预热后，若判别器在当前批上的分类准确率 EMA 超过阈值（0.75–0.90）就跳过本次判别器更新，并设最大连续跳过步数（20–50）——防止判别器过快变强、掐断生成器的学习信号
  - **稳定化两件套**（最终实验）：回放缓冲区把历史生成混入判别器批（每次 512 个，取自最近 500 个生成器批的滑动窗口）；对外服务的判别器是学习者的 **Polyak/EMA 副本**（衰减 0.995），同步时把新训练权重与现有推理权重混合而非替换
  - **为何用概率而非 logit**：逐样本有界、低方差；在最优判别器下等价于最小化 Vincze–Le Cam 散度，而 logit 无界会导致高方差策略梯度（VARL 的验证器门控设定下已有对应理论）
  - **三个隐藏验证器的任务**：四位数乘法 RAL(4B judge) **0.949**±0.016 vs 可验证奖励 0.938、SFT 仅 0.005；Countdown-Code RAL(32B) **0.878**±0.023 vs 0.858 与 0.854，且 **4,000 步后反超两个可验证奖励基线**；SMILES→分子式 RAL(32B) 0.816 但**提升更快**于二元可验证奖励（0.679），SFT 反而 0.945 最高
  - **机制发现**：二元奖励在"某提示的所有 rollout 全对或全错"时优势恒为零，判别器仍能给出不同分数——RAL 下有非零优势的 rollout 组显著更多，这是它在起步准确率低的任务上更快的直接原因；Countdown 上 RAL 的相对误差更稳地趋零，而验证器基线虽可验证奖励高、误差仍大（判别器学到了"错误解离目标多近"）
  - **隐式领域 + 防塌缩**：参考全是生物医学摘要、提示词不说领域。冻结 Haiku 判别器的奖励一路上升，却把生成压到**单一离域模板**（128 条里 125 条写成"太平洋牡蛎–微塑料–生态毒理学"，尽管词面各异）；RAL（协同训练的 Qwen3-14B 判别器）把生物医学比例推向 1 且多样性先降后恢复到初始水平
  - **NIH 基金摘要（最难的设定）**：生成器 Qwen3-32B、判别器 Qwen3-235B-A22B，仅以标题为条件。人类专家欺骗率 **0.55** vs 训练前生成器 0.44、GPT-5.6 Sol 0.37、Claude Opus 5 0.27、Gemini 3.7 Flash 0.21；五个 LLM 评审模型集成 **0.35** vs 各基线 ≤0.04。训练中判别器在当前生成上准确率反复跌落又恢复、在回放样本上保持高位——与"移动的对抗课程"一致
  - **边界与局限**：为分离判别器容量与训练时长，大多数超参固定在五个设定间共享，未做任务专属扫描；NIH 设定存在对抗协同训练固有的稳定性波动（作者自陈"保住收益的同时仍有改进空间"）；**判别器容量是实际瓶颈**——部分任务需要显著大于生成器的判别器才能追平 RLVR（成本升高，但推理期可丢弃判别器）；生成器尚未以真实研究结果为条件；定性分析只覆盖部分生成结果。所有结论基于 Qwen3 规模段与五个任务，前沿模型版本（GPT-5.6 Sol / Claude Opus 4.8–5 / Gemini 3.7 Flash）与 NIH FY2026 数据均为该时点状态
- **技术价值**：A 级（把"参考答案"变成唯一监督这件事做成了一个可复现的最小系统：判别器容量可独立伸缩、更新闸门治的是"判别器太强"这一对抗训练的典型失败模式、Polyak 奖励副本 + 回放治的是奖励非平稳——三处都是工程上能直接照搬的设计；证据链从可验证任务（有真值可对照）延伸到开放式科学写作（人类专家 + 五评审模型），并主动报告反例（SFT 在化学任务上更强、冻结判别器会塌缩、判别器准确率趋近随机时奖励仍有效）。填补仓库"学习型奖励 / 无验证器后训练"这一支的空白：与 #119 SVR（自验证精炼，属测试时计算）、掩码蒸馏（需要参考推理轨迹才能内化思维链、且需可验证奖励）互补——RAL 的差异恰恰是**不需要推理轨迹、也不需要验证器**；对科学写作这类"好答案比好评分更容易获得"的领域的后训练有直接方法论价值）

### 126. 通过近似下层响应求解约束双层强化学习

- **原标题**：Constrained Bilevel Reinforcement Learning via Approximate Lower-Level Responses
- **作者**：Naman Saxena、Vaneet Aggarwal（Purdue University）
- **日期**：2026-11-12
- **类型**：学术论文（纯理论：约束双层优化 + 非渐近复杂度；无实验、无图）
- **来源**：arXiv:2602.00282v2 [cs.LG] · [HTML](https://arxiv.org/html/2602.00282v2)
- **译文**：[works/arxiv-2602-00282-translation.md](../works/arxiv-2602-00282-translation.md)
- **原文**：https://arxiv.org/abs/2602.00282
- **核心创新**：
  - **问题**：约束双层强化学习——上层变量 $v=(x,y)$ 参数化奖励 $r(s,a;x)$ 与约束 $c(s,a;y)$，下层对每个 $v$ 解 $\max_\theta\{J_r(\theta,x):J_c(\theta,y)\geq 0\}$，上层最小化一个由**下层返回的策略**决定的目标（偏好损失 / 示范似然 / 任务性能）。已有做法要么对下层全部迭代（含投影对偶更新）反传，要么求下层鞍点系统的 Hessian 逆，代价高
  - **随机二值编码**：把下层训练期间用到的每个采样奖励与约束信号替换为取两值的随机变量 $\{-1,+1\}$，**保留下层算法所需的条件均值**，同时把对上层变量的依赖整体转移到"下层训练分布"上。于是上层梯度退化为训练分布的**得分函数梯度**（定理 1：$\nabla\Phi=\mathbb E[\nabla_vG+(G-c(v))S(Z;v)]$），完全不需要穿过下层更新——作者称之为"不反传的近似响应框架"
  - **近似响应目标**：$\Phi_{\epsilon_\ell}(v)=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$，其中 $\epsilon_\ell=\max\{\sqrt{\epsilon_{\rm bias}},\delta_\ell\}$ 把**下层数值精度 $\delta_\ell$** 与**相容函数近似的不可消除地板 $\epsilon_{\rm bias}$** 分开记账；$\lambda_{\max}$ 由一致 Slater 条件固定，常数 $C_{\rm sl}=2/\lambda_{\max}$ 只是归一化因子、与 $v$ 无关，不是压低地板的手段
  - **下层保证**：原对偶自然策略梯度 + 朴素 SGD 评论者，给出奖励次优性与约束可行性双界（定理 2／定理 4）；评论者偏差几何式衰减依赖 Fisher 非退化与相容函数近似两条假设；附录 C.1.6 构造出一族**满足假设 4–7 的有限动作策略类**（$4d$ 个动作区间，Fisher 矩阵对角且一致正定），说明这些假设非空
  - **上层保证**：无偏梯度估计（引理 16／18）与目标光滑性 $L_\Phi$；关键在**依赖路径**——光滑性常数只通过得分矩 $\bar I,\bar J$ 随"编码事件期望数"线性增长（引理 13／14／17），与下层迭代次数的高阶项无关，这是"不反传"能换来好常数的原因
  - **端到端复杂度**：期望环境交互 $\widetilde{\mathcal O}(\delta_\ell^{-6}\epsilon_o^{-2})$（定理 5），并分解为下层 $\widetilde{\mathcal O}(\delta_\ell^{-6}\epsilon_o^{-2})$ 与上层 $2H\cdot N_{\rm upper}$ 两项，逐项给出出处
  - **三个应用示例**：基于人类反馈的安全对齐（外层 Bradley–Terry 偏好损失 + Safe RLHF 式约束下层）、逆约束 RL（学约束参数使返回策略的解释力最大）、约束奖励设计（约束固定、调奖励使返回策略的任务指标最高）
  - **边界与局限**：纯理论、无实验无图，所有结论是上界而非可实现性能；$\delta_\ell^{-6}$ 的指数偏保守，$(1-\gamma)^{-1}$ 与维数 $d_x,d_y$ 的多项式依赖未优化；需要一致 Slater、Fisher 非退化与有界信号三类条件；上层非凸，只给**平稳性**而非全局最优；附录 C.2／C.3、E.2–E.4 的常数推演未独立复算（译者只保证译准，不保证算对）
- **技术价值**：A 级（把"约束双层 RL"从"要么反传下层、要么 Lindeberg 式一阶近似"的两难里拉出来：随机二值编码这一手让梯度**只依赖下层训练分布的得分**，于是投影对偶更新这种最难反传的部件自然被绕过，且复杂度账本一路记到常数——这是本仓库"约束 RL × 双层优化 × 非渐近复杂度"这条线上此前没有的作品。三处可直接照搬的设计：① 编码方差 $b$ 是显式的偏差-方差旋钮（$b=0$ 退化为无编码的期望梯度）；② 上层步长按 $L_\Phi$ 与估计量二阶矩 $V_\Phi$ 定，而二者都只随编码事件数线性增长，因此**加长下层训练不会恶化上层常数**；③ 把 $\epsilon_{\rm bias}$ 与 $\delta_\ell$ 分开写，读者能一眼看出"再训练也压不下去的那部分"。与 #125 RAL 的对照有意思：后者在经验上发现"判别器容量是瓶颈"，本文在理论上把"表示失配地板"写成不可消除项——同一件事的两种表述。与 Safe RLHF／逆约束 RL／约束奖励设计三个应用方向直接相接）

### 127. TIDE：熵门控有界偏差下的 token 级信用分配

- **原标题**：TIDE: Token-Level Credit Assignment via Entropy-Gated Bounded Deviation
- **作者**：Qiaoman Zhang、Shunhua Min、Xiang He、Zhenghan Zhang、Yuting Zhang、Guangxian Li、Yunzhu Kuang、Rui Jiang、Jingyan Zhang、Chaoyue Li、Jiayu Ding（北京大学 / 深圳大学 / 西安交通大学 / 华中科技大学）
- **日期**：2026-11-12（v1 2026-05-05）
- **类型**：学术论文（方法 + 理论 + 多基准实验；4 图 / 10 表 / 14 公式 / 1 算法 / 49 文献）
- **来源**：arXiv:2605.03327v3 [cs.LG] · [HTML](https://arxiv.org/html/2605.03327v3)
- **译文**：[works/arxiv-2605-03327-translation.md](../works/arxiv-2605-03327-translation.md)
- **原文**：https://arxiv.org/abs/2605.03327
- **核心创新**：
  - **问题**：无评论家 RL（GRPO 一族）有两处结构性缺陷——① 序列级标量优势被均匀广播到整条长 CoT 上，关键推理步骤与过渡性语法同等对待，token 级监督被稀释；② 无界逆向 KL 惩罚在策略探索到参考分布的近零概率区域时梯度爆炸，并强制出模式寻求式的保守。
  - **把"偏差"从惩罚对象改成引导信号**：不再用 KL 约束策略，而是把"与参考策略的偏差"当作探索的引导信号。以有界的 Hellinger 距离 $d_{i,t}=1-\sum_a\sqrt{\pi_\theta(a|\cdot)\,\pi_{\mathrm{ref}}(a|\cdot)}\in[0,1]$ 替代逆向 KL，并且**损失中不留任何加性惩罚**——只做乘性重加权，不产生把策略拉回参考分布的回复力。
  - **熵门控分出"探索"与"自信幻觉"**：$s_{i,t}=d_{i,t}\cdot\tilde{\mathcal{H}}_{i,t}^{\kappa}$，其中 $\tilde{\mathcal{H}}$ 是按 $\log|\mathcal{V}|$ 归一化的策略熵。高偏差 + 高不确定 = 有意的认知跳跃（放大）；高偏差 + 低熵 = 自信的幻觉（压制）。
  - **重分配权重**：$w_{i,t}=T_i\cdot\mathrm{softmax}_t(s_{i,t}/\tau)$。$T_i$ 因子保证单位均值 $\frac{1}{T_i}\sum_t w_{i,t}=1$（保住梯度量级），$s\in[0,1]$ 使权重比值被 $e^{1/\tau}$ 封顶（$\tau=0.5$ 时约 7.4）——重加权激进但严格受控。
  - **负优势的方向修正**：$A_i<0$ 时改用互补分数 $s^{-}_{i,t}=(1-d_{i,t})\tilde{\mathcal{H}}_{i,t}^{\kappa}$，把失败归因到"本应偏离却未偏离的分布内 token"，而不是惩罚真正的探索尝试；softmax 归一化在两种情形下都保持信用总量不变。
  - **零额外前向的工程账**：$w_{i,t}$ 以 stop-gradient 处理，所有新增计算（Hellinger 距离、归一化熵、门控、softmax）都作用在 GRPO 本就要为 KL 项物化的 logits 上——实测 $+3.6\%$ 时间（188 对 195 tokens/s/GPU）、峰值显存 46.5 对 46.2 GB，而 PPO 评论家需 72.4 GB 与 $+129\%$ 时间。
  - **实验结果**：Qwen2.5-32B 上 AIME 2024 达 60.0% Avg@32（GRPO 47.0 / DAPO 50.0 / FIPO 56.0），AIME 2025 达 46.0%（38.0 / 43.0）；六个留出与域外基准（MATH-500 89.2、Minerva 47.9、Olympiad 54.8、AMC23 89.3、GPQA-Diamond 43.2、LiveCodeBench 22.9）全面领先最强基线约 1.0–1.7 分；7B 规模上 43.0% vs FIPO 40.0%。
  - **机制验证（本文最重的分量）**：重加权来源对照证明增益不是"任意非均匀扰动"——随机 / 位置 / 仅熵 / 仅 Hellinger 都拿不到完整的 43.0%，只有二者的门控乘积做到；token 真值标注（评判模型 + 反事实双参照，500 条轨迹、412,000 个候选 token）上熵门控信号 Prec.@10% 0.72、AUROC 0.80；因果扰动扰动 top-5% 放大 token 掉 17.6 分，随机 5% 仅掉 3.2 分；高偏差 token 按熵劈成 67% 错误（被压制）与 23% 错误（被放大）两团。
  - **理论（附录 A）**：显式列假设 A1–A3（stop-gradient 重加权、有界优势、有界得分函数），证明梯度严格有界、轨迹级信用总量守恒、且更新与原始策略梯度的上升方向一致；同时明确声明这不是收敛定理，也不主张无偏。
  - **边界与局限**：与 FIPO 在 Cons@32（AIME 2024，均 73.0）与 Pass@32（AIME 2025，均 67.0）上持平，论文自述领先立足于 Avg@32；表 3 的留出 / 域外结果用单种子检查点，多种子协议只覆盖 AIME；负优势分支未单独消融；探索指数与 Avg@32 的原始相关 $r=0.79$，控制训练步后偏相关降到 $r_p=0.54$；熵门控是"有用但不完美"的分离器（自信的低熵 token 偶尔是正确的确定性步骤），因此用软抑制而非硬抑制；全词表 Hellinger 需要每个 token 处的策略与参考分布，极大词表下的成本未评估；评估集中在数学推理，开放式生成与通用指令遵循未验证。
- **技术价值**：A 级（两处替换都不是"再加一个技巧"，而是各自对应一个可证伪的因果假设——"偏差该被利用而非惩罚""熵能分开探索与幻觉"——并且都给了对应的验证手段：消融管前者，元分析 + 因果扰动管后者。三处可直接照搬的设计：① 把惩罚改成乘性重加权，等于绕开无界梯度又不牺牲探索，且"单位均值 + 权重比值上界"给出一个显式的激进程度旋钮（$e^{1/\tau}$，$\tau=0.5$ 时 7.4）；② 负优势用互补分数（$1-d$）而不是同一个分数，解决了"放大偏差会惩罚探索"的方向性错误，这个不对称性是很多"token 重加权"工作会踩的坑；③ 全部信号复用 GRPO 已物化的 logits，使"过程级监督"这件事的边际成本降到 3.6%——工程上这意味着可以只改 loss 层就复现。与 #125 RAL 恰好互补成一对：#125 解决"奖励从哪来"（LLM 判别器替代验证器），本篇解决"奖励怎么分到 token 上"（参考偏差 + 熵替代 PRM 与评论家），两者共享"不做价值网络"这一前提。填补仓库里"无评论家 RL 的信用分配"这一支的空白，此前 GRPO/DAPO 只作为背景被提及）

### 128. Cerebras 正式发布分离式推理：GPU 做预填充，晶圆级芯片做解码

- **原标题**：Cerebras Launches Disaggregated Inference
- **作者**：Atharva Talpade（Cerebras）
- **日期**：2026-11-17
- **类型**：官方技术博客（发布稿，含生产实测数据）
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-launches-disaggregated-inference-translation.md](../works/cerebras-launches-disaggregated-inference-translation.md)
- **原文**：https://www.cerebras.ai/blog/cerebras-launches-disaggregated-inference
- **核心创新**：
  - **从架构论证走到生产落地**：由 GPU 承担提示词处理（预填充）、Cerebras 系统承担输出生成（解码）。推理云实测：AMD Instinct GPU 做预填充 + CS-3 做解码，相比纯 CS-3 配置**每兆瓦 token 吞吐 5×**，且 token 生成速度零损失（2026-11-14 共享 GPT-OSS-120B 端点，按聚合式基线 1× 归一化，16:00 切换分离式推理）。
  - **为什么分离对解码特别有效**：预填充是计算密集、解码是内存带宽密集；把预填充迁到 GPU 后，CS-3 的全部服务容量转投解码。Cerebras 以 SRAM 为中心的晶圆级设计给出量化对比——单芯片数十 GB SRAM + 数十 PB/s 带宽，相当于典型 GB300 GPU 的 **350× SRAM 容量、5,400× 内存带宽**（原文图注口径：解码快 10×）。
  - **四类负载切分排成一条速度谱**：GPU 聚合式 < 投机解码（草稿—目标）< 注意力—FFN 分离 < 预填充—解码分离；当目标是高度交互式推理时，只有后者有独特优势。
  - **方案产品化（伙伴可复制）**：Cerebras 参考架构 + 两条集成路径——① 端到端分离式软件栈：分离式推理框架（预填充池/解码池路由、副本容量与健康管理）+ 预填充引擎（vLLM / SGLang 等开源引擎）+ Cerebras 解码引擎 + KV Portal（经 RDMA 搬运含 KV 缓存的中间状态）；② 仅解码 SDK：伙伴自带推理框架与预填充引擎，另提供 mock 解码副本与参考集成。
  - **产能路线**：到 2027 年底推广到「数百兆瓦」规模，叠加 CS-4、扩产与规划中的 700 MW 数据中心容量；早期访问伙伴包括 AWS、Fireworks AI、Gimlet Labs、General Compute。
  - **边界与局限**：厂商对自家生产端点的自测自报，样本窄（单模型 GPT-OSS-120B、单端点、单日时间窗），未给 TTFT / TPOT / P95 等延迟数据——而跨机 KV 传输的尾延迟正是分离式架构的经典风险；「每兆瓦」口径（IT 功率还是含制冷总功率）未定义，跨厂商不可横向比较；文章后段是伙伴计划招募。
- **技术价值**：A- 级（没有新方法，但把「分离式推理」从概念论证推进到**可引用的一手 per-MW 生产数据**，并给出一套可复用的软件栈分解，是 #36 解释篇的落地续篇；扣分在样本窄、无延迟数据、体裁偏发布稿）

### 129. 在通用硅光芯片上同时实现光谱测量与可编程滤波

- **原标题**：Simultaneous spectral measurement and programmable filtering on a universal silicon photonic chip
- **作者**：Yangyang Wan、Rui Tang、Kazuhiro Ikeda、Makoto Okano、Kasidit Toprasertpong、Mitsuru Takenaka（东京大学 / 日本产业技术综合研究所 AIST）
- **日期**：2026-11-18
- **类型**：学术论文（实验 + 理论）
- **来源**：arXiv:2611.23667v1 [physics.optics]
- **译文**：[works/arxiv-2611-23667-translation.md](../works/arxiv-2611-23667-translation.md)
- **原文**：https://arxiv.org/abs/2611.23667
- **核心创新**：
  - **把"波长依赖"从误差项翻转成功能资源**：通用线性光路（两个 Clements MZI 幺正网格 + 中间对角幅度层 = 任意线性变换的 SVD 硬件）传统上刻意让两级网格**等光程**，以消除波长相关相移、保证宽带工作。本文反其道而行，在中间互连层**故意**引入不等长波导（最大光程差约 420 µm、平均约 172 µm），让相位随波长演化成为额外的光谱自由度——同一块芯片因此既能做重建式光谱测量，又能做可编程光谱滤波。
  - **器件**：8 输入 × 8 输出硅光芯片，两个 Clements 网格各 28 个 MZI，中间 8 条不等长波导各含一个平衡 MZI（50:50，臂长 75 µm）做幅度调制，共 64 个 MZI 全热光可调；波导宽 440 nm，芯片 2.94 mm × 9.5 mm，端面耦合。
  - **光谱测量**：不等长阵列等价于多个非平衡 MZI 并联，输出端口形成空间散斑；标定传输矩阵后用 CVX 凸优化（L1 稀疏 + L2 平滑正则）重建光谱。物理只有 8 个输出端口，但通过重构网格状态把有效散斑通道扩到 96（12 种状态，稀疏谱）或 256（32 种状态，宽带谱），把"有效通道数"与"物理端口数"解耦。
  - **实测指标**：分辨率 0.05 nm（可分辨间隔 0.05 nm 的双波长），带宽 > 100 nm（120 nm 范围单波长扫描）；散斑互相关 HWHM 实测 0.6 nm，与 $\Delta f \approx c/(2n\Delta L_{max})$ 吻合；8 路独立激光并行测量；可重建 EDFA 宽带谱及"宽带 + 1590 nm 窄带峰"复合谱。
  - **可编程滤波**：网格 A 充当分光器、网格 B 充当可重构网格，联合重构即可任意裁剪指定端口的频率响应；用遗传算法 + 模拟退火混合优化补偿制备缺陷与热串扰（每 5 次 GA 迭代插入一次 SA，约 100 轮收敛）。同一端口可在单峰带通与多峰多谷响应间切换；不同端口可同时实现不同滤波器（1548.5 nm / 1551 nm）。
  - **测量 + 滤波同时进行（本文最实用的部分）**：把部分输出端口指定为滤波端口、其余端口提供散斑；在保持滤波响应几乎不变的前提下切换芯片状态，获取不同散斑以补足重建通道。进一步做了闭环演示：先测入射谱 → 按目标配置滤波电压 → 把滤波输出回灌到其余输入端口再测滤波后光谱（7 入 × 7 出 = 49 个有效散斑通道，足以重建 1547–1553 nm 的 120 点谱），实现动态滤波 + 光谱反馈。
  - **机理边界**：最小通带宽 $\Delta f_{filter} \approx c/(n\Delta L_{max})$ ≈ 1.2 nm，滤波器有效带宽 $f_{FSR-eff} \approx c/(n\Delta L_{ave})$ ≈ 4.5 nm——两者分别由最大与平均光程差支配，即"分辨率靠最长臂、带宽靠平均臂"。
  - **工程约束**：温度漂移是主要不稳定源（硅热光效应，1 °C ≈ 0.08 nm 波长偏移；非均匀温变更糟，会同时扭曲滤波响应与已标定散斑），需 TEC + PID 闭环稳在 40 °C，文中验证了 10 h 稳定性；端面耦合 + 传播损耗合计约 10 dB/输入端口，规模化会进一步恶化，作者建议改用超低损耗硅波导或氮化硅平台。
- **技术价值**：A- 级（对光计算 / 光互连硬件方向）。它没有提出新算法，但给出了一个很"硬"的架构洞察：通用幺正网格的波长依赖性长期被视为需要抵消的缺陷，本文用不等光程把它变成可编程的光谱维度，从而在一枚芯片上同时得到 0.05 nm / >100 nm / 8 路并行的光谱仪与任意可编程滤波器，并补上闭环"测谱—滤波—再测谱"的完整实验。对大规模光计算/光交换系统的意义在于：波分复用通道的在线监测、闭环校准与可编程光谱前端原本需要独立的光谱仪 + 滤波器两套器件，现在可由同一套 MZI 网格基元承担。局限同样清晰：仅 8 条不等长波导限制了滤波精度；热光调谐带来自发热与热串扰；损耗与面积随规模线性恶化；补充材料中的理论推导（S1）未纳入译文。与 #121「Mie 光学计算」同属光子计算硬件支线，但切入点是光谱维度而非矩阵运算。

### 130. NAQsim：面向快速、空间高效的中性原子量子计算全栈架构仿真框架

- **原标题**：NAQsim: Full-Stack Architecture Simulation Framework for Fast and Space-Efficient Neutral Atom Quantum Computing
- **作者**：Yosuke Ueno、Shinichi Sunami、Toshihide Hinokuma、Yasunari Suzuki、Akihisa Goban、Hayata Yamasaki、Teruo Tanimoto、Ilkwon Byun（Nanofiber Quantum Technologies / RIKEN 量子计算研究中心 / 东京大学 / 牛津大学 / 九州大学）
- **日期**：2026-09-13
- **类型**：学术论文（量子计算体系结构支线，非 AI 模型研究；体系结构模拟框架 + 全栈协同优化 + 资源评估，MICRO 2026）
- **来源**：arXiv:2609.14478v2 [quant-ph; cs.AR]
- **译文**：[works/arxiv-2609-14478-translation.md](../works/arxiv-2609-14478-translation.md)
- **原文**：https://arxiv.org/abs/2609.14478
- **核心创新**：
  - **首个面向中性原子 FTQC 的全栈仿真框架**：现有工具（XQsim / QIsim、Quration）面向超导或格点手术，无法建模中性原子特有的原子穿梭、AOD 路径冲突、逻辑量子比特 patch 重叠。NAQsim 以 OpenQASM 程序、逻辑指令集、量子比特平面、控制硬件四类输入，经编译（指令翻译 / 调度 / LQ 映射）、执行（指令分解为激光器视角的 µop，含 AOD 拾取—穿梭—释放流水线与路径冲突建模）、估计（执行时间、物理量子比特数 / 面积、逐层 LER）三阶段给出架构级评估。
  - **发现并量化 patch 旋转瓶颈**：在 8 个实际 FTQC 负载（4 个 QPE、adder、qft、ising1d/2d）上，逻辑量子比特 patch 旋转平均占总执行时间 61.9%（55.3%–77.6%），根因是空间高效反射协议需要逐行顺序交换、延迟为 $O(d)$。
  - **编译器优化**：把 `TR_H_ROT` 拆成 `TR_H` + `ROT`，暴露两个机会——按“横截 CX 两操作数边界形状相同”的真实约束跳过不必要的旋转；在父子指令的层区间内灵活调度旋转。提出聚合（最大化单层旋转数，适配集体反射）与分散（最小化单层旋转数，适配直接旋转的硬件上限）两种策略。
  - **D3-ROT 全栈协同优化**：控制硬件上用 SLM 快速开关（约 1 µs）替代毫秒级图案切换，实现直接旋转；量子比特平面上用异构平面，仅保留少量双倍面积专用旋转 patch；编译器上用分散策略把每层旋转数压到至多 3。三者合起来把平均暴露旋转延迟从 520 µs 降到 49.8 µs，整体平均加速 2.27×、最高 2.57×（Hei），面积开销仅 22.4%，与理想零开销直接旋转的差距仅 13.8%。
  - **与格点手术的系统对比**：NA 平台单轮 ESM 为 237 µs（超导为 1 µs），传统 NA 格点手术需 237× 执行时间；基线横截架构已降到 58×，D3-ROT 进一步降到 25.5×；时空开销从基线的 9.0× 降到 3.9×。AOD 敏感性：仅 4 对 AOD 只慢 9%，拾取/释放延迟升到 120 µs 慢 27%，但 D3-ROT 在该保守配置下相对基线加速反而升到 4.01×。资源态工厂使 D3-ROT 时空开销乘 1.81×（格点手术为 1.14×），但相对 NA 格点手术仍有 61× 优势。
  - **边界与局限**：纯架构仿真，不含真实量子硬件实验；控制硬件时延 / 错误率取自文献假设（表 I），结论依赖这些参数；仅覆盖横截表面码，未实现 qLDPC 与更多码族（作者在讨论中给出扩展路径）；资源态工厂的吞吐模型为概率性 trace 仿真，未做电路级纠错解码验证。
- **技术价值**：A- 级（量子计算体系结构支线）。它不是 AI 模型研究，但作为“全栈建模工具 + 瓶颈驱动协同优化”的方法论样本很完整：先用模拟器把此前被一阶资源估计忽略的 patch 旋转量化成 61.9% 的主要瓶颈，再分别从编译器、控制硬件、量子比特平面三层给出可组合的解法，最后用消融、格点手术对比、AOD 敏感性和资源工厂分析把收益与代价交代清楚，并开源可复现工件。扣分在于无硬件实测、参数假设较强、与仓库 AI 大模型主线无直接关系；若作为体系结构方法论参考，价值高于普通量子计算综述。

### 131. Claude 形状的科学：让 AI 去找适合 AI 的问题

- **原标题**：Claude-shaped science
- **作者**：Matthew Schwartz（哈佛大学）
- **日期**：2026-10-01
- **类型**：研究随笔 / 客座文章（Anthropic Research；非同行评议、作者自述）
- **来源**：Anthropic Research
- **译文**：[works/claude-shaped-science-translation.md](../works/claude-shaped-science-translation.md)
- **原文**：https://www.anthropic.com/research/claude-shaped-science
- **核心创新**：
  - **把"阻抗失配"变成方法论**：作者认为当前 LLM 擅长科学但不是"科学家"，强迫它按人类科研流程工作、再逐句纠错，投入产出比极低。转折点是承认模型的实际能力画像——跨领域知识广度、编程、数学/统计前沿知识、机器速度读论文与数据——转而主动寻找"Claude 形状"（适配当前模型能力边界）的问题，而不是让模型硬扛"人类形状"的问题。
  - **BootLoops：把一次性对话沉淀为可生长的工具框架**：一套开源数学物理精确计算工具 + 科学协议，定位类似 Claude Code 之于 Claude、Codex 之于 GPT。要求 Claude 在处理问题时**既用旧工具也造新工具**，失败项目留下的工具也进入工具包；同类积分/方程在不同学科反复出现（扩散–福克–普朗克–薛定谔同构；费曼积分约化的有限域方法可迁移到演化生物学），因此工具可跨域复用。作者用"凸包"比喻：人类知识前沿是锯齿状的，AI 的用武之地是"人类够得着、但还没有具体某个人走过去"的中间区域。
  - **工程化编排（本文对智能体系统最有价值的部分）**：所有 Claude Code 会话跑在 Google Cloud 虚拟机的终端里，每个项目一个会话，另设主会话负责协调、分配算力、验证结果；每个会话内的子智能体后台跑计算，以 markdown 文件在项目文件夹间传递中间态。子智能体还起隔离作用——撞上 Fable 5 的生物安全分类器时只关停单个 agent，不会毁掉整条会话。另设写作会话、仓库/手册/网站会话、工具代码验证会话，以及扮演"对抗式审稿人"反复核查结果的会话。针对 compaction 丢上下文，用定期整理/合并文件与协议技能保底。
  - **自述产出（均标注为待独立验证）**：散射振幅方向 30 个积分用 BootLoops 端到端算完（15 个复现已知结果 + 15 个此前未算过，含椭圆费曼积分）；生态学解开 Etienne 方程，并在巴罗科罗拉多岛得出树种构成变化比中性理论允许快 4.5 倍，随后与 James O'Dwyer 合作转为"减去中性预测、研究残差"的极简生活史模型；群体遗传学解开 30 年历史的积分并分析千人基因组计划 57 亿对邻近突变，找到基因转换证据；经济学把五家顶刊 4,452 篇论文的复现包（约 30,000 个例程）从 MATLAB/Stata 移植为开源代码并核对数字，形成 NBER w35782；语言学用 AccStack 覆盖 6,072 种语言、附 160,000 篇音系学文献。三个月内从约 400 个候选问题中产出 18 个领域、19 位合著者的 36 篇稿件。
  - **失败模式清单（可直接复用）**：Claude 没有时间感且爱演；爱宣布胜利（"完成了，只有一个星号备注"≈没完成；"一个未证明的引理"可能就是整个证明）；默认硬啃数天计算而不是造一个几分钟的工具；自动检查不可信、"吻合良好"这类定性判断要自己看图；结论可能算对但推断错；品味不可信，偏爱古老争论而非"新近可能"的问题。应对：死板的成功标准、亲眼看图、追问到你自己信、要求"更聪明地想"、持续追问更好的结果。
  - **边界与局限**：n=1 的单用户自述，无模型侧机制/训练/评测数据；科学结论多数"仍在进一步探索和验证"，无方法细节、消融或同行评议；作者与 Anthropic 的立场关系需要打折；文章反对把 AI 科学等同于"千禧年难题/大科学"式宣传，认为进步仍靠数据—理解—核查的迭代回路，AI 只是加速而非取消该回路。
- **技术价值**：B+ 级（智能体工程与能力边界支线）。它的可引用价值不在"AI 攻克了生态学"，而在三件事：① 用能力画像反推问题选择，而非让模型模仿人类科研流程；② 一套可落地的主会话—项目会话—子智能体—对抗审稿人的编排与隔离模式；③ 一份罕见的、把模型失败模式写到可操作程度的清单。扣分在体裁与证据强度：随笔、非同行评议、单用户、科学结果未独立验证、带厂商平台色彩。

### 132. 用 Claude 设计更高效的量子电路

- **原标题**：Designing more efficient quantum circuits with Claude
- **作者**：Anthropic（Andi Gu 主导，Alek Kemeny 指导；与 Susanne Yelin、Mikhail Lukin 合作）
- **日期**：2026-10-16
- **类型**：研究博客 / 成果发布（配套 arXiv:2610.22367；非同行评议）
- **来源**：Anthropic Research
- **译文**：[works/designing-efficient-quantum-circuits-translation.md](../works/designing-efficient-quantum-circuits-translation.md)
- **原文**：https://www.anthropic.com/research/designing-efficient-quantum-circuits
- **核心创新**：
  - **可验证闭环下的自主电路设计**：给 Claude 纯文字规格 + 外部评测器（检查正确性，按 qubit×gate 打分），Claude 写 Python、收反馈、改设计，轮次间无人工输入；8 个计算原语（化学、优化、量子模拟、数论、数值计算）上均找到优于已发表最优的电路。
  - **可逆 divsteps 模逆（椭圆曲线点加法核心）**：可逆性约束迫使朴素实现存储全部分支历史，量子比特爆炸。Claude 先试经验解码规则，在 256 位规模失败后转向理论：证明若干新代数恒等式，导出精确解码公式，经大规模数值仿真与 Lean 形式化验证，得到首个无需存储分支历史的可逆 divsteps 实现；再以"存储 vs 解码"阈值为参数形成设计族，扩展帕累托前沿（一个设计多用 12% 量子比特、门数降至 1/17）。整个探索为一次 53 小时、极少人工输入的运行。
  - **DQI 的 Reed–Solomon 解码器**：用 Berlekamp–Massey 替代扩展欧几里得算法（固定轮数、固定步骤，适配量子电路单一门序列）；临时值从当前状态重构而非存储，异常值则用 4.03 亿次采样仿真测量实际频率，把最坏情况 35 轮 × 665 量子比特的预留压缩到 19 量子比特（约万分之一运行失败，仍在容错预算内）。相对 Google 此前构造门数降至 1/12——来自方法、电路架构、资源预算三层改动的叠加。
  - **模型行为观察与纠偏**：早期 Claude 偏保守，反复自我怀疑、偏好已知方法；通过"要求并行提出若干质性不同方案"+"偶尔提示拓宽搜索"缓解。文章明确区分 Claude 的自主产出与人类给出的初始 brief/提示。
  - **边界与局限**：厂商自述，8 个任务仅详述 2 个；qubit×gate 是运行时间代理指标，不等同端到端量子优势；评测器实现、任务规格与基线细节需回查论文；量子硬件与纠错仍是独立瓶颈。
- **技术价值**：A- 级（模型能力研究 / AI for Science 支线）。它的价值不在"AI 攻克量子计算"，而在给出"可代码化 + 可自动判对 + 可标量打分 → 无人工闭环自主设计"的完整方法论样本，并保留失败路径、三层归因与模型局限性；与 #131《Claude 形状的科学》构成"主张 → 例证"的对照：后者论证应为模型挑"Claude 形状"的问题，本文正是三个条件（可写代码、可判对错、可按成本打分）齐备时的硬案例。

### 133. 3D-NAND-CIM：混合键合 3D NAND 闪存模拟存内计算宏单元，权重密度达 4.8M weights/mm²

- **原标题**：3D-NAND-CIM: A Hybrid-Bonded 3D-NAND-Flash-based Analog In-Memory-Compute macro offering 4.8M weights/mm2
- **作者**：Pritish Narayanan、Athanasios Vasilopoulos 等（共同一作；IBM Research × Micron Technology，DARPA OPTIMA 项目）
- **日期**：2026-11-20
- **类型**：学术论文（硬件原型 + 实测数据）
- **来源**：arXiv:2611.27479v1 [cs.ET; cs.AR]
- **译文**：[works/3d-nand-cim-analog-in-memory-compute-translation.md](../works/3d-nand-cim-analog-in-memory-compute-translation.md)
- **原文**：https://arxiv.org/abs/2611.27479
- **核心创新**：
  - **混合键合把逻辑贴在存储晶圆上**：把一片 14nm FinFET 逻辑裸片（含输入驱动、CCO-ADC、局部控制器、SRAM）以芯片对晶圆（CoW）混合键合方式贴到 3D NAND 闪存晶圆上，构成一个完整的模拟存内计算（AIMC）宏单元；键合后还要经过 NAND 阵列、通孔链（约 330 对混合键合）与焊盘连通性三重筛检，才切割、引线键合、上测试平台。
  - **权重密度 4.8M weights/mm²**：较 PCM（66K/28K）、RRAM（3.9K）、NOR Flash（410K）、SRAM（137K）高 1–2 个数量级，是把 AIMC 的容量上限从"小网络"抬到"大模型常驻片上"的关键一步。24M 权重、512×256 瓦片规模，宏单元等效面积 5mm²。
  - **4 管差分权重 + 1-of-16 电导**：每个 MVM 权重用一对行线加一列线编码，四个 NAND 器件中两个编程到目标电导（16 档，目标 4 位）、另两个压到最低电导；逻辑值取两条列线积分电流之差，实现有符号输入 × 有符号权重。ReLU 网络下输入非负，可每行线放一个权重，行数翻倍。
  - **CCO-ADC 的位切片与电荷保持**：每条列线接一个电流控制振荡器 ADC，模拟前端把电流打进两个小电容、数字后端数充放电次数；8 位输入拆成多个位切片，用持续时间、计数器位权重或脉冲幅度区分有效位。位切片末尾的残留电荷会被丢弃并造成量化误差，论文用"保留电荷"（含仅在计数器比例因子相同时保留）与"向上取整"两种模式来抑制——实测保留电荷收益明显，盲目向上取整几乎无效。
  - **实测能效-精度折中**：MVM 噪声在前 48 层基本恒定，介于等效 x8w3 与 x8w4 之间；MVM 时间 360ns 时 4.2 TOPS/W、0.58 TOPS/mm²，等效 3 位权重精度。WideResNet-16-8（11M 权重全部上片，17 层）在 CIFAR-10/100 上分别达 95.96%/76.57%，软件基线 96.39%/79.8%。
  - **边界与局限**：能效与面积效率仅与既有 NVM 型 AIMC 持平，远不及数字 SRAM-CIM（同表可达数百 TOPS/W），价值在容量而非能效；仅验证小型 CNN 与 CIFAR，未涉及 Transformer/LLM 负载；未报告 NAND 耐久性、保持特性与逐器件编程耗时；5mm² 是估算的宏单元等效面积，原型载体因复用被放大；权重等效 3–4 位，CIFAR-100 掉 3.23 个百分点。
- **技术价值**：A- 级（硬件与基础设施方向）。真实流片 + 分层实测，把"3D NAND 能不能做模拟存内计算"从概念推进到可测原型，并用权重密度这一维度重新划出 AIMC 的能力边界；对整个 AI 硬件栈的意义在于，它给"权重容量墙"提供了除 HBM/HBF 之外的一条存储介质路径。扣分在于能效无突破、验证规模小、关键可靠性指标缺失，距离可用加速器仍有工程距离。

### 134. 与 AI 共事

- **原标题**：Working with AI
- **作者**：Nathan Wilmers、Maxim Massenkoff、Peter McCrory（Anthropic 经济研究团队）
- **日期**：2026-11-23
- **类型**：研究报告（定性研究；66 次企业访谈，非同行评议）
- **来源**：Anthropic Research
- **译文**：[works/working-with-ai-translation.md](../works/working-with-ai-translation.md)
- **原文**：https://www.anthropic.com/research/working-with-ai
- **核心创新**：
  - **方法**：66 次面对面视频访谈（25–40 分钟），覆盖美国 58 家 Anthropic 企业客户；作者自述不是随机样本，用人口普查局商业趋势与展望调查（BTOS）的 AI 采用企业做规模与行业基准；价值、组织变革与瓶颈分类由自动编码工具完成，未报告编码一致性。
  - **价值来源（图 2）**：多数应用靠扩大产出而非削减成本创造价值——约一半来自加速或扩展现有工作，另一半来自质量提升与新产品；十分之一的价值由员工直接获得（更愉快的工作、更少琐事）。约 300 个用例中，87% 自动化了此前的人工工作，20% 替换了外购软件。
  - **“价值 × 组织变革”（图 1）**：近 300 个应用按自报价值与组织变革深度排布，r = +0.39。轻量应用（临时数据分析、幻灯片）易嵌入现有结构但价值低；高价值应用往往要求改流程（对每次代码提交做 AI 审查）或改角色（营销经理改写含品牌规范的 skill.md，而非逐份设计文档）。
  - **就业影响的精确口径**：只有 2 家因 AI 自动化真正消灭岗位，5 家劝退拒绝采用者；但三分之二公司因 AI 减少招聘（其中三分之一直接收缩职能、不补招），9 家削减外包，尤其是离岸、模块化的开发/客服/法务/后台岗位（一家金融公司裁掉 100 余名离岸数据与开发外包，一家把来年审查员招聘削减 90% 以上）；另有 10 家因 AI 增招实施与 IT 岗位。AI 原生初创：6 家估算无 AI 需 4 倍人手，一家 COO 的运营预算 90% 花在 token、10% 在人力。
  - **瓶颈在组织内部（图 4）**：审查 AI 产出的注意力稀缺、采用不均、缺少上下文与共享基础设施是主要瓶颈；客户怀疑与监管很少被提及。“你离钱越近，模型在这份工作上就越难出色。”
  - **自上而下的两种失败**：一是专家抵触——要自动化专家的工作，却要专家搭提示词、评估输出，等于“给自己做棺材”；二是脆弱——两年前的模型打出的绩效评分、没人用的“僵尸”应用、随模型升级三个月就过时的定制系统；伴随监控恐惧（“全景敞视效应”）与权力向高管集中。
  - **自下而上的天花板**：非技术专家用 vibe coding 做出高价值工具（80 小时的 401(k) 缴款审计、替代 1 万美元/年 SaaS 的交易跟踪器、替代 25 万美元遗留应用），但停在个人生产力：140 件 AI 生成软件中，产品功能与基础设施仍归技术员工（图 3），自制替代品仍需审查、维护与“最后一公里”实施，并因加速不均把成本转嫁给未采用者（“Claude 手榴弹”）。
  - **围绕 AI 重组的三条路径（图 5、图 6）**：拓宽角色（“两个人加 Claude”，把线索、客户主管、客户成功合并为全生命周期角色，降低协调成本）；把员工转岗到瓶颈任务（人际与战略、代码审查、产品“品味”、数据标注）；建设共享基础设施（智能体可访问的数据仓库、非开发者编程的安全边界、公开地工作）。任务重新分配桑基图显示：工程师任务流向产品/设计/业务，非技术职能接手编程与新任务。
- **技术价值**：B+ 级（模型能力研究 / 人机分工支线）。没有模型技术，但提供三样可引用的一手材料：① 价值与组织变革的经验关联——不是“上了 AI 就有效”，而是高价值用法普遍伴随流程或角色改动；② 就业影响的精确口径——减招与砍外包远多于裁员，且离岸模块化任务是脆弱环节；③ 一张“最后一公里”瓶颈清单（审查注意力、采用不均、上下文与基础设施），对智能体产品设计直接可用。与 #131《Claude 形状的科学》、#132 量子电路构成“问题选择 → 自主设计 → 组织落地”的连续叙事：没有自动评测器时，人就是闭环。扣分在体裁与证据强度：厂商客户样本、价值全为自报、无采用前后的量化结局、自动编码未报一致性；原文自身还有 100/140 件软件的数字不一致（译文已加译者注）。

### 135. 用 Astra 搜寻遥远的行星

- **原标题**：Searching for distant planets with Astra
- **作者**：OpenAI（文末署名；摄影 Kevin Bond）
- **日期**：2026-11-24
- **类型**：研究博客（AI for Science / 用户故事；非同行评议）
- **来源**：OpenAI
- **译文**：[works/openai-astra-distant-planets-translation.md](../works/openai-astra-distant-planets-translation.md)
- **原文**：https://openai.com/index/searching-for-distant-planets-with-astra/
- **核心创新**：
  - **两条并行的业余搜索**：OpenAI 工程师 Kevin Bond 用 Codex 扫开普勒望远镜约 10 万颗恒星的公开观测；创业者 Ethan Byrd 试过几个 AI 模型后选定 Astra，扫 TESS 约 1,900 万颗恒星，并分别做"广撒网"与"宜居带"两项搜索。对象都是已公开、且已产出过较明显信号的数据。
  - **模型承担的是工程劳动，不是判定**：读已发表方法 → 合并成搜索程序 → 试改代码看是否更好 → 两级筛选（一个智能体宽扫光变曲线，另一个对标记出的候选做精查）。是否成立仍由外部天文学家裁定。
  - **唯一像样的效度证据是已知阳性对照**：Bond 的管线标记 200 多个信号，其中 10 个来自此前已确认的行星；两颗星突出——KIC 5689121（天琴座，约太阳一半大小，13.8 天一次凹陷，遮挡量对应约 2.4 倍地球直径）、KIC 6691030（北天暗星，4.8 天一次，小于海王星）。SETI 研究所的 Vishal Gajjar 独立跑了一遍搜索，命中同样这两条信号。
  - **Byrd 侧**：首轮扫描得 49 个候选，最强的一个已送交 TESS 团队等待进一步分析，另有两个待提交，搜索仍在运行。
  - **把"确认"的成本写明**：候选不等于行星——食双星与仪器温漂都能造出同样的凹陷；需要统计论证、更多观测、有时改用径向速度法，最后经同行评议。原文措辞是"可能要几个月到几年"，且**没有任何一个候选被确认为行星**。
  - **边界**：官方自述、样本仅 2 人；无精确率/召回率、无假阳性清单、无运行成本与耗时；Astra 只以"tools like Astra"一笔带过，无版本或接口信息；两张核心图表（行星累计发现量、四条对齐光变曲线）为 canvas 交互渲染，静态档案无法保存，译文保留图注并加译者注。
- **技术价值**：B 级（模型能力研究 / AI for Science 支线）。它不提供模型技术，但提供了一个罕见的、写出验证链条的样本：阳性对照（找回 10 颗已知行星）→ 独立复算（SETI）→ 待外部机构分析（TESS）。与 #132 量子电路形成有意义的对照——那篇的闭环由自动评测器完成、可无人值守，本文没有评测器，闭环必须由外部专家补上，恰好标出"可自动判对 / 必须人工判对"的分界；与 #131、#134 一起构成"问题选择 → 自主设计 → 外部验证 → 组织落地"的连续叙事。扣分在体裁与证据强度：厂商自家的模型与自家人案例，宣传属性明显，技术密度低于仓库大多数条目。

### 136. GPT-6 模型展现出内生的蛋白质设计能力

- **原标题**：GPT-6 models demonstrate intrinsic protein-design capabilities
- **作者**：OpenAI
- **日期**：2026-11-24
- **类型**：研究博客（AI for Science / 蛋白质设计；配套预印本，非同行评议）
- **来源**：OpenAI
- **译文**：[works/openai-gpt6-protein-design-translation.md](../works/openai-gpt6-protein-design-translation.md)
- **原文**：https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/
- **核心创新**：
  - **"内生能力"是分环节主张，不是端到端替代**：GPT-6 系列仅靠推理 + 通用编程工具，在骨架生成（通常用 RFdiffusion）与序列重设计（通常用 ProteinMPNN）两个环节达到专用模型水平；但候选筛选仍依赖 Boltz-2、OpenDDE、ESMFold2，实验一的序列仍由 SolubleMPNN 提供。原文自陈"端到端零样本 de novo minibinder 尚未确立"。
  - **湿实验计数**：与 Onava 合作，322 个 minibinder 对 5 个靶点 → 35 个（10.9%）阳性（PD-L1 5 / IL-7Rα 3 / TrkA 1 / VEGF-A 8 / IL-17A 18），五个靶点各至少 1 例结合；原文承认 RFdiffusion 原始研究报告的命中率更高，仅以"筛选严格度与'结合'定义"解释口径差异。
  - **反记忆化证据（全篇方法学最硬处）**：给模型一个未公开的 PD-L1 minibinder 结构，GPT-6.2 给出的两条序列在 90 个氨基酸中分别与原序列差 52、58 个，彼此差 44 个（近一半），而两者都在实验室显示出结合；107 个由此制作的蛋白质中 14 个（13.1%）结合。
  - **抗体环区重设计与序列级替换**：6 个 VHH 结合 IL-4Rα，182 个环区设计 128 个（70%）显示结合；再从 5 个治疗性抗体改约一半环区氨基酸，272 个片段 179 个（66%）结合 PD-1/PD-L1。
  - **计算对照面（同口径，逐项对照专用模型）**：模体骨架搭建 43.7% vs RFdiffusion 27.8%（MotifBench 30 项，初步分析）；CATH 折叠设计 18.9% vs Proteina 17.1%（200 项）；小分子对接 PoseBusters（位置与朝向均未知）GPT-6.2 93%、内部模型 96% vs DiffDock-L 50%，Scarpino（已知成键原子对）92%/97% vs DiffDock 60%；抗体对接 DockQ 0.05→0.28→0.57→0.81（隐藏全部侧链）；突变效应秩相关 0.41→0.52→0.57→0.66（265 组，优于 ESM2-650M）。
  - **短板与自我打折**：从序列预测完整结构的 TM 分数仅 0.16→0.26→0.38，ESMFold2 为 0.93——"能设计结构却预测不准结构"是参差不齐能力前沿的量化样本；反推序列测试的异常高准确率可能部分来自记忆化或生成过程留下的模式。
  - **边界与局限**：厂商自述，无第三方复核；预印本《GPT-6 as a Universal Foundation Model for Protein Biology: Beyond Specialized Models》只给标题、不给编号或链接，方法不可核；无表格、无消融、无失败设计分析、"数百对"抗体—靶点无确切数；生物安全仅一段，指向《防范框架》而无具体评估项。
- **技术价值**：A- 级（模型能力研究 / AI for Science 支线）。它是仓库首个把"通用模型 vs. 领域专用模型"落到**湿实验计数**上的样本，并自带三条可引用的方法论线索：①"内生"是分环节而非端到端；②用未公开结构 + 差异显著的序列反证记忆化；③主动标出哪些基准需要打折。与 #132 量子电路（闭环由自动评测器完成，可无人值守）形成对照——本篇闭环只能用湿实验，一次循环以周/月计，终点只有"是否结合"，标出"可自动判对 / 必须真做实验"的分界；与 #60 Prot42 这类专用蛋白质语言模型并置，正好构成"专用模型做到极致 vs. 通用模型分环节追平"的两端。扣分在体裁与可核性：官方博客、方法细节不可核、命中率对比口径不利。

### 137. 为什么光子设计正在变成系统级难题

- **原标题**：Why Photonic Design Is Becoming a System-Level Challenge
- **作者**：Chris Maloney（Keysight Technologies 光子产品组合业务拓展总监）
- **日期**：2026-11-24
- **类型**：厂商技术博客（VPIphotonics 仿真案例，非同行评议）
- **来源**：Semiconductor Engineering
- **译文**：[works/why-photonic-design-system-level-challenge-translation.md](../works/why-photonic-design-system-level-challenge-translation.md)
- **原文**：https://semiengineering.com/why-photonic-design-is-becoming-a-system-level-challenge/
- **核心创新**：
  - **反例本身**：两条多模 VCSEL 通道（850 nm / 910 nm）的 3 dB 带宽几乎相同（27.0 vs 27.8 GHz，差约 3%），但 26.5625 GBaud PAM4 信号经 150 m 宽带多模光纤（OM4）传输后，850 nm 通道性能更好；作者归因于多模光纤的损伤（模间色散、色度色散、差分模式时延 DMD、波长相关行为），而不是 VCSEL 本身。
  - **三层抽象的分工**：器件（device）层回答物理行为，元件（component）层回答器件之间如何协同，系统（system）层回答完整设计能否在目标应用中交付性能；层级之间存在反馈迭代（元件设计 → 系统设计 → 元件优化），因此需要集成设计工具。
  - **框架与验证面**：VPIphotonics 以参数化构件搭建链路（激光器、耦合器、光纤、光电探测器、滤波器、接收机），虚拟测试台覆盖 DMD、EMBc、环入通量 EF 三项标准测量，系统级输出看眼图与符号错误率——把仿真量与工程师评估成品链路的实测口径对上。
  - **主张的边界**：分层仿真是光电子行业**常识**，本文的增量只在于用一个可演示的反例把常识讲清楚；证据全部来自厂商自家仿真器，无第三方复现、无实测对照、无模型参数、无误差分析。
  - **原文自身的数字矛盾**：正文写 `26.5625 GBaud`，fig2 图注写 `25 Gbaud`，同一研究两个口径（译文按原文两处保留并加译者注），可作为该稿编辑强度的直接证据。
- **技术价值**：C 级（硬件与基础设施外圈）。它讨论的是光链路**仿真工具方法论**，不是 AI 计算：与 #66（支持 100 波长复用的并行光计算，光计算硬件）、#67（光子学迫使芯粒架构重新思考，CPO/混合键合带来的多物理场协同设计）相比，本篇既不讲计算也不讲封装，只讲"该在哪个抽象层级做仿真"。收录理由是它可作为"元件指标 ≠ 系统性能"这一命题最简教学样本，并为 #66/#67 提供方法论注脚；扣分在体裁（厂商技术博客、产品线导向）、可核性（无实测、无复现、无参数）与技术增量（结论不依赖本文即可得）。

### 138. 大语言模型可证明推理的进展

- **原标题**：Progress on provable inference for large language models
- **作者**：Roy Rinberg、Alex Allain（Anthropic）；Alessandro Chiesa（EPFL、StarkWare）、Miranda Christ（MIT、RESI）、Rahul Dalal（Anthropic STEM Fellows Program、Succinct）、Giacomo Fenzi（EPFL）、Ben Mayer（Anthropic Fellows Program、MIT）、Guy Weissenberg（EPFL）
- **日期**：2026-11-02（2026-11-09 更新）
- **类型**：研究博客（开源原型发布 + 研究进展汇报，配套技术报告、协议规范与 Apache 2.0 代码，非同行评议）
- **来源**：Anthropic Research
- **译文**：[works/provable-inference-translation.md](../works/provable-inference-translation.md)
- **原文**：https://www.anthropic.com/research/provable-inference
- **核心创新**：
  - **系统 FlashProve**：对 Llama 4 Maverick（400B 参数 MoE，每 token 激活约 17B，4-bit 量化权重）做推理的 zkSNARK 证明。单张 H100 上约 110 token/s；每个 1,024-token 请求的证明 18.78 MB；客户端只需 6.5 MB 承诺，在 24 核 CPU 上 17 秒（单线程 21 秒）验完。离线承诺阶段每个模型一次，约 39 分钟，一份承诺约可支撑 1,600 万次请求。
  - **代价口径**：按单 GPU 计，证明 24 个请求约为 vLLM（同模型 FP8 版，八张 H100）处理同量请求的 72 倍（多次运行 66–77 倍），vLLM 最高负载下约 94 倍——即全文所称「约 2 个数量级」（实测约 70–95 倍）。
  - **协议结构**：离线期发布对权重的隐藏承诺，在线期对每批请求出证明，断言「被承诺的模型在被求值时产生这些 token」。四条性质：完备性、可靠性（只依赖验证方正确）、零知识（只依赖证明方正确）、简洁性。底层是 IOP（交互式预言机证明）+ 哈希函数编译，构件含带线性约束的码接近性检验与查找论证，具备后量子安全性。
  - **三项工程取舍**：证明量与实际激活专家数成正比（非全部 400B）；请求按批事后证明，每批只打开一次承诺；权重分段流式读入，单张 80 GB GPU + 约 290 GB 主机内存即可（量化模型约 232 GB）。
  - **形式化验证兜底**：用 Lean 写出完备性/可靠性/零知识三条顶层命题并给出机器可检查的证明，另提供可执行 Lean 验证器与 C++ 快验证器；作者主动列出**两道信任缺口**（形式化命题是否符合意图需人工审计、可执行代码是否等于 Lean 协议需人工审计）。
  - **十年 zkML 性能谱系**：SafetyNets 2017（两层 MNIST CNN）→ zkCNN 2021（VGG-16，88.3 s/证明）→ Kang 等 2022（MobileNet v2）→ ZKML GPT-2（159 s/token）→ EZKL 2023（966 s/token）→ zkLLM 2024（13B，单 A100 约 2.5 tok/s）→ zkGPT 21.8 s / zkPyTorch 150 s/token / ZKTorch 20 min（2025）→ VerInf（同一 Maverick 模型 0.02 tok/s）→ DeepProve 2026（单机 2.9 tok/s，分布式 31 tok/s）→ Attestable 2026（Gemma 4 31B，53–77 tok/s）。同一模型上的对照：VerInf 在 DGX Spark 上 1,000 token 需 14.3 小时、证明 93.6 GB、验证明近一天。
  - **四条应用场景**：为 AI 发展定速（监管者用证明核验硬件是否真在服务推理）、篡改检测（服务器被攻陷或模型冒名顶替都会因无法出证明而暴露）、文本溯源（如「失败证明」：某模型在补丁上至少试了 100 万 token 仍未发现 bug）、模型审批（只服务获批模型）。另附与可信执行环境（TEE）路线的对比：软件密码学方案不依赖防篡改硬件。
  - **边界与局限**：研究原型而非同行评议，性能全部自报、无第三方复现；比较基线为 FP8 而证明用 4-bit，精度不同档；证明只覆盖**整数权重模型 + 贪婪解码**（浮点实现或采样解码会在某处偏离，不再匹配被证明的计算）；隐藏的是权重而非架构；侧信道（如出证明耗时）未处理；上下文仅 1,024 token，与前沿模型数十万至百万级差距明显；快可执行代码本身无形式保证（Lean、论文、代码三者一致性未证明）。
- **技术价值**：A- 级（对齐与安全 / 模型可验证性，仓库该主题首篇）。它把「模型输出可验证」从玩具规模推到前沿规模，并且是少见的把**性能数字、代价倍数、形式化安全命题与自我限制**同时写清楚的工程自述；十年 zkML 谱系本身就是可复用的坐标。与 #132（用 Claude 设计量子电路，闭环由自动评测器完成）、#136（GPT-6 蛋白质设计，闭环只能靠湿实验）同属「AI 产出如何被审计」这一能力边界主题：那两篇问「任务能不能被自动判对」，本篇问「产出到底是不是它声称的那个模型产的」。与 #66/#67 这类光计算/封装条目互补——后者讲算力怎么变快，本篇讲算力产出的东西怎么被证明来源。扣分在体裁与可核性：官方博客、数字自报、上下文与解码假设都远离真实对话负载。

### 139. 如何通过寄存器回收优化 NVIDIA RTX Blackwell 上的 NVFP4 注意力

- **原标题**：How to Optimize NVFP4 Attention on NVIDIA RTX Blackwell Through Register Recycling
- **作者**：Atharva Joshi（NVIDIA）
- **日期**：2026-11-25
- **类型**：厂商技术博客（NVIDIA Technical Blog；kernel 优化已合并进 FlashInfer 主分支，附生产流量基准，非同行评议）
- **来源**：NVIDIA Developer Blog
- **译文**：[works/nvfp4-attention-register-recycling-translation.md](../works/nvfp4-attention-register-recycling-translation.md)
- **原文**：https://developer.nvidia.com/blog/how-to-optimize-nvfp4-attention-on-nvidia-rtx-blackwell-through-register-recycling/
- **核心创新**：
  - **约束驱动的调度**：寄存器已占 95.3%（producer warp 3,072 + consumer warp 59,392 = 62,464，SM 共 64K 个 32 位寄存器）→ 装不下第二块完整分数 tile → 把每个 N128 分数 tile 拆成两个 N64 槽位，半块做完指数运算与 NVFP4 量化后立即回收其寄存器，交给下一个 tile 的 QK 矩阵乘，形成「跨块乒乓」（N64/N64 cross-block ping-pong）。
  - **RTX 为何要反着优化**：数据中心 Blackwell 的前向注意力受限于 softmax（FlashAttention4 用流水线 + `exp2` 模拟绕开），而 RTX Blackwell 的 BF16 矩阵乘吞吐低，注意力受限于 MMA——所以 RTX 上抬吞吐的手段是降到 NVFP4，而不是照搬数据中心那套 softmax 规避。
  - **指令级的两条硬约束**：TMA 加载绑定 128×128 形状（用不满即浪费带宽）；`mma.sync.aligned.kind::mxf4nvf4.block_scale.scale_vec::4X.m16n8k64` 把单条 MMA 限制在 m16/n8/k64，覆盖 k=128 必须发两条——且 MMA 同步执行，发指令的 consumer warp 必须等它算完才能继续做在线 softmax，Tensor Core 的空档正来自这里。
  - **数值语义不变**：在线 softmax 状态仍在完整 N128 分数 tile 上统一更新后才消费任一半块；warp 结构（4 producer + 8 consumer）与 K/V 加载粒度都不动，因此是纯调度优化。
  - **两套加速口径**：kernel 级（同输入、同打包张量、同 `log-sum-exp`）1.17×–1.64×，因果掩码 8,192 长度最优 1.64×；端到端生产模型 1.11%–15.34%，OmniDreams 因注意力占比高（自注意力 + 缓存历史）达 15%，Helios 因 NVFP4 只覆盖部分注意力调用仅 1.1%–1.8%——两者不能混说。
  - **证据的软处**：「Tensor Core 大片空档」没有任何 profiler 数字（无 MMA util、无 stall 归因），只由两段 CTA 时间轴动画示意；全文也未给 NVFP4 相对 BF16 的输出质量指标，精度仅靠引用 SageAttention3 的两级缩放结论背书。原文自身有一处对不上：Helios「All self-attention calls」报 1.11%，而 5.94→5.87 的比值是 1.18%（译文照译未擅改）。
  - **落地路径**：核心优化已合并 FlashInfer 主分支（PR #4502）并开放 SM120 NVFP4 注意力 API；姊妹篇讲 Reactor 如何把它接进生产服务栈。
- **技术价值**：A 级（推理优化 / 低精度注意力 kernel 工程，仓库该格首篇）。与 #123（剖析器隐藏了什么：快速准确的 GPU 性能建模）、#124（现代 NVIDIA GPU 存储层次的逆向）构成「观测 → 建模 → 改调度」的链条：那两篇教你看清硬件，本篇是在看清之后、在寄存器将近占满的约束下重排流水线；与 NVFP4 量化工具链条目互补——后者讲训练后量化如何产出 NVFP4 权重，本篇讲推理期 kernel 怎么把这口饭真正喂进 Tensor Core。扣分在体裁与证据面：厂商博客、单一 SKU（SM120）、无第三方复现、无精度数据、核心机制只有动画示意。

### 140. 用 Claude 加速药物研发的早期进展

- **原标题**：Early progress on accelerating drug development with Claude
- **作者**：Anthropic 生命科学团队（机构署名；原页无个人作者）
- **日期**：2026-10-27（2026-11-13 更新）
- **类型**：研究博客（六家外部机构合作 + 一个自建项目的进展汇报；每个案例配独立技术报告/预印本，非同行评议）
- **来源**：Anthropic Research
- **译文**：[works/early-progress-drug-development-translation.md](../works/early-progress-drug-development-translation.md)
- **原文**：https://www.anthropic.com/research/early-progress-drug-development
- **核心创新**：
  - **立论：瓶颈是分布的，不是一个点**：文章开头明确反对「AI for Science = 让模型提出新分子设计」这一窄口径，把药物研发拆成一串任务（靶点识别、分子设计、可制造性优化、法规申报、试验设计与执行），主张只能扎进真实项目逐个打通。六个案例因此是该策略在六个环节上的取样，而不是六份广告。这一框架是它不属于「纯应用案例」的主要理由。
  - **Enveda（法规文书审阅，证据最硬）**：CDP 系统在 4 份批次记录 / 1,061 页上，提出人工审阅者发现的全部 11 个问题（经 Enveda 质量部门判定需处理），另新增 7 个人工漏掉的问题；人工审阅 25.9 小时 vs 计时运行 2.8 小时（降 89%，且 2.8 小时已含审阅者核查系统意见的时间）；无需处理的意见 33/42（79%）vs 人工 79/96（82%）；未检出编造性意见，仅一处误读（被划掉的手写更正）并主动标注需对照源数据核实。对照组是两对内部审阅者 + 两位外部顾问，评分由未参与审阅的质量部门成员按「审计员会不会提这个问题」打分。IND 模块 2 初稿 4 小时 vs 人工约 3 个月；另行起草的研究者手册经审阅只有 1 处单位换算小错，已提交 FDA。明确写「CDP 是人工审阅的补充而非替代，放行决定仍归质量部门」。
  - **BigHat（先导化合物优化，质疑度量本身）**：两个抗体片段、7 轮、约 1,010 个变体 / 1,232 个样本、约 10 周；最终分子结合紧 6–9 倍、稳定温度高 8–18°C、抗聚集更好（正文另称「10 倍以上 / 18°C」，指全体变体极值，两处口径已注明）。方法学价值高于性能提升：仪器把**展开**与**聚集**混在一条曲线上，导致「熔解温度」实际记录的是溶液崩解，人力与软件把一半以上样品判为不可靠却不往回追；Claude 回到两条原始曲线判断两者不能分开读，提出新指标（VHH 用聚集**速率**、scFv 用按浓度校正的崩解温度），并设计「双浓度 / 双升温速率」实验证伪旧指标，且在结果到来前先预测哪些数字会变——是「质疑度量」而非「优化度量」。
  - **Divergence Labs（hit 生成，带失败模式）**：食物过敏 IgE 破坏剂，双臂设计（锚定臂 + 破坏臂）；Claude 产出约 35,000 个设计 / 22 段自主工作 / 约 2,750 GPU·小时；破坏臂 91 个里 20 个在 1–2 分钟内可测量地撬离 IgE、3 个在可达浓度下优于 Xolair；锚定臂 57 个里 3 个（约 5%）结合且亲和力与已获批抗体相当；此前同类工作最长 9 个月。**明写局限**：Claude 在「继续深挖 vs 转向」上不如人类务实（第一组结果已定论，仍提五轮设置微调的后续设计），「挑最值得做的实验」仍是人的判断；hit 只是药物开发的第一步。
  - **Generate Biomedicines（模态工程）**：用 Claude Code 搭智能体系统重构 CAR T 的**信号结构域**，最好设计短约 70% 而效力不减，实验室中细胞表面受体数量约 10 倍、杀瘤更高效；186 个设计进第一轮，首轮「假设生成 + 实验」两周。
  - **The Column Group（公司创设）**：筹建 Pleiades 并做两个 Claude Skill（靶点评估 / 临床策略），靶点评估 Skill 在 45 组「疾病—靶点」配对上评估，把文献调研从数周缩到数天；临床策略侧只给流程对比，无量化产出。
  - **Mithril Medicine（一个人的管线）**：双特异性「桥接」抗体治疗 LAMA2-CMD / αDG；工具分子使小鼠握力与肌力约 2 倍，2–6 周龄死亡 1/8 vs 8 只对照死亡 4/8（12 只健康鼠全存活）；一人 + Claude 管理 11 家外部实验室，一个新项目从想法到详细立论/设计/实验策略 2–3 天（估计无 Claude 需 1–2 个月）。明写「小鼠早期结果，不是人体试验」。
  - **利益关系全部披露**：六个面板里五个写「Anthropic 提供 Claude 使用额度与工程支持」，BigHat 另写「Anthropic 支付了实验室工作费用」，Divergence 另含「报销部分第三方算力」。引用数字时必须连同披露一起引用。
  - **抓取侧事实（可复用的方法论）**：六个案例正文是客户端渲染的 `flyoutLink` 弹出面板，静态 DOM 里只剩一个不可点击的 `<span role="button">`，正文只在 Next.js RSC payload 的 `markDefs[].flyout.body` 里。Defuddle 系抓取会丢掉全文约 6/7（静态层 1,880 词 vs 恢复后 13,450 词），而导出稿的字数、外链、段落自检**全部通过**——丢的是一整块正文而非碎片。本条目已从 RSC payload 恢复 219 个块 / 11,573 词，见于译文附录 A。
- **技术价值**：B+ 级（AI for Science 的工业流程侧，仓库该格首篇）。此前的 AI for Science 支线覆盖「闭环由谁判定」的前两段——#132（量子电路，闭环由自动评测器完成、可无人值守）、#136（GPT-6 蛋白质设计，闭环只能靠湿实验、终点是「是否结合」）；本篇补上第三段：CMC 文书、GMP 批次记录、IND 申报、临床试验规划，闭环终点是「审计员会不会提这个问题」，且最终决定必须由人签字。它与 #131（Claude 形状的科学，科研 harness 方法论）互补——后者讲一个人如何编排模型的会话与子智能体，本篇讲一家公司如何把模型嵌进受监管的流程。扣分在体裁与可核性：厂商与合作方自述、无第三方复现、方法细节全在外部技术报告、Generate/TCG/Mithril 三节只给方向性结论。

### 141. 通过思维链向量投影实现轻量推理迁移

- **原标题**：Lightweight Reasoning Transfer via Chain-of-Thought Vector Projection
- **作者**：Yulin Qi、Shuo Xu、Shuxia Lin、Qingjian Ni、Xu Yang、Xin Geng（东南大学计算机科学与工程学院）
- **日期**：2026-11-25
- **类型**：学术论文（方法 + 多基准实验 + 消融 + 案例研究；arXiv 预印本，未同行评议）
- **来源**：arXiv:2611.34183v1（cs.CL）
- **译文**：[works/cot-vector-projection-reasoning-transfer-translation.md](../works/cot-vector-projection-reasoning-transfer-translation.md)
- **原文**：https://arxiv.org/abs/2611.34183
- **核心创新**：
  - **把"直接注入"推进到"投影注入"**：已有的 CoT 向量工作（本篇文献 [20]）只能在残差维度相同的模型间直接加向量（同宽 Qwen2.5-Math-7B 的两个变体），工程意义有限；本文处理残差维度不兼容的师生对，为每层学一个无偏置线性投影器（1536×3584 用于 1.5B 学生、3584×8192 用于 7B 学生），使 7B→1.5B、72B→7B 成立。
  - **监督成本三条线同时收紧**：学生侧只用 200 条样本（占官方训练集 2.67%–2.68%）、只用最终答案交叉熵（式 4 仅一项）、两个骨干全程冻结、不访问教师 logits 与隐状态、不做师生表征对齐；投影器 5.51M（7B→1.5B）/ 29.36M（72B→7B）参数，存储的干预向量 1,536 / 3,584 维，占学生参数量约 1e-4。
  - **教师向量学一次、可复用**：教师侧沿用可学习 CoT 向量目标——注入路径（提示 + 最终答案）与参考路径（提示 + 完整解题轨迹）在补全位置上做残差坐标的 KL 对齐，加上注入路径的最终答案交叉熵（λ_CE=0.5、τ=1）；向量学完即冻结，每个学生只训自己的投影器，此后无需访问教师。
  - **主结果**（剔除 200 题支撑集的留出题）：7B-Instruct→1.5B 的 GSM8K 44.95→66.93（+21.98）、MATH 38.08→59.13（+21.05）；72B-Instruct→7B 的 GSM8K 61.48→71.85（+10.37）、MATH 53.17→71.04（+17.87）。本就强的 1.5B-Instruct 学生几乎无变化（−0.09 / +0.34）。
  - **同等条件对照**（MATH，同检查点、同 200 条、同两 epoch）：未适配 38.08、LoRA 48.98、SFT 47.94、DistiLLM 49.20、投影 CoT 向量 59.13——比最强基线高 9.93 点，而基线拿到的是完整 CoT 监督，本文只用最终答案。
  - **消融的区分度（本篇最硬处）**：直接训学生向量 37.46（低于不注入的 38.08）、范数匹配随机向量 + 投影 42.63、教师向量 + 投影 59.13 → 投影器结构本身约贡献 4.5 点，其余约 16.5 点来自教师向量的内容；HumanEval 同口径为 72.81（基线）/ 71.93 / 70.18 / 77.19。
  - **跨数据集与代码任务**：GSM8K 训练 → SVAMP 26.20→70.10（+43.90）、ASDiv 33.90→75.76（+41.86）；四个代码基准上 instruct 学生 +3.23~4.67 pass@1，基础 7B 在 HumanEval +9.65 但在 LiveCodeBench / DS-1000 为 0。
  - **边界与反例照实报**：附录 C 案例 3 注入前后输出逐字节相同（完全不生效）、案例 4 干预把答对改成答错（语义错位：把"总共剩多少杯"读成"每只鸡多少杯"）、案例 5 注入学生超过教师（教师逐人取整得 10 箱，真值 9 箱）；附录 B 显示 1.5B-Instruct 的净变化掩盖双向流动（GSM8K 43 次由错转对 / 44 次由对转错）。
  - **局限（收录时的保留意见，作者部分自陈）**：全部实验在 Qwen2.5 家族内部，跨家族/跨分词器未验证，而投影器这层最可能在此失效；SVAMP/ASDiv 的高增益来自极低基线（26.20 / 33.90），终值仍远低于教师；代码任务上基础学生收益不均，作者归因于基线过低与单层干预不足但未做多层对照；注入层与尺度仍需每基准 200 题的标注支撑集来选，"无需教师"不等于"无需标注"；单次运行、无多 seed 方差，表 1 中 −0.09/+0.34 这类量级不应读成方向性结论。
- **技术价值**：A- 级（推理优化 / 训练与蒸馏技术主线）。它回答的是"用向量承载能力"这一族方法里最实际的一个问题——当师生宽度不同时向量还能不能用、代价是什么。与 #117（掩码蒸馏：把思维链内化进参数）和 #118（停止向量：把一次因果引导干预内化）构成互补三格：前者改参数、后者改解码行为，本篇两者都不改，只借一个投影器把教师侧的推理结构搬进学生。扣分在证据面：同族师生对、单次运行无方差、跨家族未验证。

### 142. 高层代码，晶圆级性能

- **原标题**：High-level code, wafer-scale performance
- **作者**：Michael James（Cerebras Systems 联合创始人、先进技术首席架构师）
- **日期**：2026-11-16
- **类型**：厂商技术博客（产品发布 + 编译器机制说明 + 应用基准）
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-high-level-code-wafer-scale-translation.md](../works/cerebras-high-level-code-wafer-scale-translation.md)
- **原文**：https://www.cerebras.ai/blog/high-level-code-wafer-scale-performance
- **核心创新**：
  - **把抽象的层次抬上去**：此前给晶圆级引擎编程，向量/流/事件硬件要靠 intrinsics 显式调用，描述符、任务事件连线、fabric 路由全手工，非标量程序「写得接近汇编」。Tungsten 的解法是把这些资源交给编译器——**像几十年前 CPU 寄存器分配那样**：什么进访问模式寄存器、循环怎么定义、fabric socket 与微线程怎么分配，由代价模型与优化 pass 在看得见整个程序的前提下决定，并在运行期换入换出。直接后果是重构一份代码变成「改一改」而不是重写。
  - **语言面的最小证据**：教程里 Jacobi 模板更新的 4 行代码——`∀p ∀q v[p][q] <- u[p][q+1] + u[p+2][q+1];` 等——每一行都是对整个数据块的循环，各自编译成一条向量指令；`<+-` 是向目标累加的运算符（语义同 `+=`）。没有描述符设置，没有任务连线。
  - **硬件底座**：90 万核心的数据流机器，核心多到可当连续体；数据到达即触发消费它的计算；访问模式寄存器在多维数组与 fabric 流上行走，地址算术不花指令；一条指令可把整个循环当操作数；事件驱动控制流取代轮询与分支。结果是循环体很短也能跑到接近峰值，且摊薄到整片晶圆还继续变快——越过其他机器停滞/变慢的那个点之后依然如此。
  - **三条可对照的基准**：SNAP（核辐射输运标准代理）单台 CS-4 **1.6 PFLOP/s**，超过 El Capitan 超算上的 10,800 张 GPU；HPCG 单系统 **1.04 PFLOP/s**；晶圆级分子动力学比 Frontier 快 **748×**。
  - **智能体编程的实证**：一位研究员 + 一个编程智能体、约两周、全程一个聊天窗口，写出粒子网格（PIC）代码——按已发表算法实现、用开源 XOOPIC 校验参考实现、跑仿 EMPIRE 的问题，并自己写测试/图/文档、自查自修 bug。单系统每秒推进 6,000 万粒子 × 7,200 时间步 = **4,300 亿次粒子更新/秒**（6e7×7200=4.32e11，自洽）。
  - **Aviary 的 11 个应用**：热传导（九点模板）、反应扩散（Gray–Scott）、浅水方程（另外收录简化盆地[版本](https://arxiv.org/abs/2511.11542)）、SNAP、HPCG（27 点稀疏求解 + 多重网格预条件 CG）、FFT、MD（短程 Lennard–Jones）、EAM（表格化嵌入原子势）、PIC、高阶流体动力学（二维高阶拉格朗日可压缩）、以及「即将发布」的基于强化学习的设计优化（AI 模型针对充当世界模型的物理仿真优化设计）。多数源自 NNSA「先进内存技术」计划下与 Sandia / LLNL / LANL 的合作；MD 承接 2024 年 Gordon Bell 入围工作，且那份成果已用上 Tungsten 早期版本。
  - **外延**：同一份 Tungsten 代码跑 1 块晶圆或跨集群；全球海啸仿真用了 64 块晶圆，而这类部署可扩到 2,048 台系统。
  - **抓取侧事实（可复用的结构信号）**：Aviary 那张「鸟停在铜晶圆裸片网格上」的图**不是位图**，而是 CSS 合成——`background-image` 底图 + 绝对定位的透明鸟 PNG + `@keyframes` 入场动画 + `::after { content: attr(data-project) }` 工具提示 + 6 个热点链接。Defuddle 对它完全无感，整块（含 `span.sr-only` 里的图注）没有进入导出稿。判断依据不能数 `<img>`，而要数 `data-slicetype`：本页 9 个 slice、其中 3 个 `customFigure`，导出稿只落 2 个视频 + 1 张图 —— 差值就是丢的块。已补录到源快照附录 A，静态归档保留底图，飞入动画与热点不可复现。
- **技术价值**：A- 级（硬件与基础设施 / 晶圆级计算的编程模型，仓库该格首篇）。它给出的不是「我们更快」，而是一套机制解释：编译器如何接管晶圆上那批以前必须手写绑定的资源，以及抽象层次抬升后「重构 = 编辑而非重写」的工程后果。与 #128（Cerebras 分离式推理，服务侧把预填充与解码拆给 GPU 与晶圆）互补——那篇讲晶圆怎么被**用**，本篇讲晶圆怎么被**编程**；与 #139（NVFP4 注意力的寄存器回收）构成同一件事的两级粒度：那篇在寄存器将近占满的约束下手排 kernel，本篇是让编译器来做这类决定。扣分在证据面：三个性能数字出自厂商自测或第三方基准但无复现细节，「设计优化器」属产品预告，且全部结论出自单一厂商视角。**收录的边界（须明写）**：收录它等于认可「厂商发布的编译器 / 应用集性能主张」属于本仓库追踪范围。

### 143. 再聪明的模型，也救不了一个糟糕的执行框架

- **原标题**：A Smarter Model Won't Save Your Bad Harness
- **作者**：Sarah Chieng、William Ryan、Sherif Cherfa（Cerebras）
- **日期**：原文未标注发布日期（2026-12-01 抓取）
- **类型**：厂商技术博客（观点 + 概念框架 + 单轮对照实验）
- **来源**：Cerebras 官方博客
- **译文**：[works/cerebras-bad-harness-translation.md](../works/cerebras-bad-harness-translation.md)
- **原文**：https://www.cerebras.ai/blog/a-smarter-model-won-t-save-your-bad-harness
- **核心创新**：
  - **把 harness 升为一等变量**：agent = 模型 + 执行框架（harness）+ 环境。框架决定模型能看到什么、能做什么动作、结果如何回灌、何时算完成；没有框架，模型只是 token 生成器。
  - **17 项职责清单**：提示词构造、上下文选择、工具与工具 schema、工具执行、主循环、状态、编排、钩子、记忆、上下文压缩、规划、权限/沙箱、错误处理、验证、终止判定、约束——可直接当作 agent 评测与实现的功能分解表。
  - **基准是「模型—框架」配对的属性**：Table 1 汇总 8 组固定模型、仅改基础设施的实验，全部为正收益：Opus 4.5 从 SEAL 45.9% 到 Claude Code 55.4%（+9.5pp）；Grok 4 换 xAI 脚手架 +14–16pp；Terminal-Bench 2.0 加提示/中间件/验证 +13.7pp；Vercel 把 15 个工具减到 2 个，任务成功率 80%→100%；Deep SWE 同一 Opus 4.7 在 OpenCode 40、Cursor CLI 32、Claude Code 27。
  - **harness 是推理放大器**：规划、重试、验证、压缩、编排每次都追加模型调用，串行循环里延迟线性叠加；慢推理逼出「更少更大的调用 + 异步」，快推理才让实时编排、实时纠偏、投机执行、激进自纠错「放进交互之内」。Cerebras 上 GPT-5.6 Sol 达 750 tok/s、整轮响应低至 0.4 s。
  - **单轮对照实验**：同一模型 Claude Opus 4.6、同一白板应用任务，Factory Droid 8 分钟 vs Claude Code 19 分钟（快约 2.4×、工具调用约 20 vs 40、成本 $1.60 vs $1.87）；两者都通过五项需求，差别是框架把模型转成「已验证工作」的效率。
  - **瓶颈迁移**：推理不再是瓶颈后，瓶颈落到工具调用与框架本身；生产代码库示例里单任务工具调用 1–5 次，而复杂任务可串起几十到数百次。
- **技术价值**：B 级（模型能力研究 / 智能体评测方法学，仓库该角度首篇）。它的可引用价值不在「Cerebras 更快」，而在把评测界长期忽略的 harness 变量说清楚：同一模型的分数漂移可达 7–16 个百分点，比较模型前必须先声明框架。与 #131《Claude 形状的科学》（harness 作为科研工具）、#142《高层代码，晶圆级性能》（编译器式抽象）互补。扣分在证据强度与立场：主实验 n=1、作者自承「结果可能不同」，且发文方正是低延迟推理的受益者；Table 1 的 8 组数据是二手汇总而非本文复现。

### 144. 通用 Transformer

- **原标题**：Universal Transformers
- **作者**：Mostafa Dehghani、Stephan Gouws、Oriol Vinyals、Jakob Uszkoreit、Łukasz Kaiser（阿姆斯特丹大学 / DeepMind / Google Brain）
- **日期**：2018-07-10（v1）；2019-03-05（v3，ICLR 2019 会议版，本译文所据）
- **类型**：学术论文（架构提出 + 理论论证 + 多基准实验）
- **来源**：arXiv:1807.03819v3
- **译文**：[works/arxiv-1807-03819-translation.md](../works/arxiv-1807-03819-translation.md)
- **原文**：https://arxiv.org/abs/1807.03819
- **核心创新**：
  - **把"深度"变成递归的时间维**：Transformer 用一摞互不相同的层，深度恒等于层数；UT 用同一组权值（自注意力 + 逐位置变换函数）在深度上反复应用，深度因此随输入可变。每个位置的表征在每个递归步被并行修订两次：先自注意力在所有位置间交换信息，再由共享的变换函数逐位置施加（深度可分离卷积或两层全连接）。
  - **与 RNN 的关键区分**：UT 不在序列位置上递归，而在每个位置表征的"连续修订"上递归；它是"一组参数共享的并行 RNN，各自演化逐符号隐状态"，因此保留了 RNN 的递归归纳偏置，同时保住 Transformer 的时间并行与全局感受野。
  - **逐位置动态停机（ACT）**：为每个符号单独预测停机概率，越过阈值即冻结该位置状态，直到全部停机或达到最大步数。实验中 bAbI 三支撑事实任务的平均思考步数（3.8±2.2）高于两事实（3.1±1.1）与一事实（2.3±0.8），即模型按所需支撑事实数自行调节深度。
  - **图灵完备的归约论证**：把神经 GPU 归约为 UT——忽略解码器、令自注意力模块为恒等、变换函数取卷积、递归步数取输入长度，恰好得到神经 GPU。标准 Transformer 的顺序操作数恒定，在有限精度下不可能是计算通用的；UT 因步数可随输入长度伸缩而不受此限。
  - **实验覆盖六个任务族**：bAbI 上 UT 平均错误 0.23（10K 单任务），对比 Transformer 15.2；LAMBADA 语言建模困惑度 142、准确率 0.19，对比 Transformer 7321、0.0；算法任务（训练长 40、测试长 400）字符级准确率 0.91/0.96/0.34；LTE 记忆任务全部达到 1.0；WMT14 英德 base 档 28.9 BLEU，对比 Transformer base 28.0。
- **技术价值**：A 级（"深度方向权值共享 + 自适应深度"这条线的奠基文献，仓库该角度首篇）。它的可引用价值不在"UT 比 Transformer 更强"，而在三件事：① 把"深度"从结构常量变成可随输入伸缩的计算量，并给出可图灵完备的构造性论证，使这一性质从工程选择升级为理论结论；② 用"递归步中能否访问记忆"这一判据统一区分 UT / RNN / 记忆网络，此后被广泛沿用；③ 首次在较小、结构化的任务上证明 ACT 这类条件计算能实质提升准确率，同时诚实报告了它在机器翻译上的轻微下降。与 #141《Attention 就是你所需要的一切》构成"源头—推广"的成对阅读；与 #142《高层代码，晶圆级性能》互补（前者改深度结构，后者改编译抽象）。
  - **收录边界（写在这里，因为收录它等于认可这条线的主题归属）**：实验规模停留在 2018 年的 base/small 档位，WMT 上仅比 Transformer base 高 0.9 BLEU，**不能外推为"UT 普遍优于 Transformer"**；动态停机在机器翻译上带来轻微下降（表 7 用的是无 ACT 的版本），作者未给出机制解释——"结构化任务有效、MT 无效"这一分裂在原文中未被解释。
  - **原文自身的瑕疵（译文保留原样 + 译者注）**：附录 E 的平均错误 7.78 与其自身 20 个任务行重算值 7.785 差 0.01；附录 F 第 4 张图编号为 Figure 9（跳过 8），子面板标为 (a)(b)(a)(b)。

### 145. 循环 Transformer 作为可编程计算机

- **原标题**：Looped Transformers as Programmable Computers
- **作者**：Angeliki Giannou、Shashank Rajput、Jy-yong Sohn、Kangwook Lee、Jason D. Lee、Dimitris Papailiopoulos（威斯康星大学麦迪逊分校 / 普林斯顿大学）
- **日期**：2023-01-30（arXiv v1）
- **类型**：学术论文（构造性理论 / 表达能力证明）
- **来源**：arXiv:2301.13196v1
- **译文**：[works/arxiv-2301-13196-translation.md](../works/arxiv-2301-13196-translation.md)
- **原文**：https://arxiv.org/abs/2301.13196
- **核心创新**：
  - **把"编程"落成具体权重**：不是论证 Transformer 有表达能力，而是给出显式权重构造——输入序列分三段（暂存区 scratchpad / 内存 / 指令），循环执行同一组层，输出接回输入当作下一轮输入。循环等于 CPU 的时钟周期，输入序列等于穿孔卡片。
  - **常数层即可通用**：深度不随程序长度增长。SUBLEQ 单指令模拟需 9 层 2 头；矩阵求逆、幂迭代、SGD 各 13 层 1 头。深度只取决于单条指令的实现复杂度，是常数。
  - **FLEQ 泛化 SUBLEQ**：把"相减并条件跳转"推广成 `mem[c]=f_m(mem[a],mem[b])` + 条件跳转，$f_m$ 可以是矩阵乘法、非线性函数、多项式等可硬编码进网络的操作，仍保持图灵完备（附录 C 用 Minsky 机给出归约）。
  - **三层用途演示**：基础计算器（倒数、开方，引理 21–22 给出隐层神经元数的紧界 $\Omega(\frac{\log(1/(\epsilon\delta))}{\epsilon\delta}+\log C)$）；线性代数库（转置、乘法、求逆、幂迭代）；在隐式两层全连接网络上跑反向传播 + SGD 的上下文学习（算法 11–12 是完整的指令级程序）。
  - **统一模板下的误差可控**：附录 B 给出读写操作（$\lambda>\log\frac{Gdn^3}{\epsilon}$）、矩阵乘法（线性化 softmax 的偏差 $\le 4\frac{e^{\epsilon_1/C_1}\epsilon_2}{n}$）与 $T$ 次循环后误差累积（每步 $\epsilon'<\epsilon/T$）的严格界。
  - **单指令集的完整实现**：附录 D 把指令执行拆成 7 步（读指令 → 取数 → 搬进函数块 → 计算 → 搬回 → 写回 → 更新程序计数器），每步用一层注意力 + 前馈实现，掩码位用 ReLU 构造。
- **技术价值**：A 级（"Transformer 计算理论"这条线的构造性奠基，仓库该角度首篇）。可引用价值有三：① 把"循环 Transformer 是通用计算机"从渐近命题推进到**可编译、权重显式给出**的具体架构，深度是常数而非随程序增长；② 给出了完整的成本核算——层数、头数、宽度、误差界齐全，可以直接当"表达能力要付多少代价"的参照；③ 附录 C/D/E 的构造（SUBLEQ 图灵完备归约、单指令集 7 步流程、倒数开方的神经元数界）可以脱离卷积框架单独引用。
  - **与 #144《通用 Transformer》互补且互为引用**（本篇引用了 UT）：UT 讲深度方向权值共享 + 自适应停机 + 实验效果，本篇讲同一问题域下的构造性可编程性证明，没有实验。两篇合起来是"循环/递归换计算能力"这条线的实验面与理论面。
  - **收录边界（写在这里，因为收录它等于认可这条线的主题归属）**：本文证明的是**表达能力与可实现性**，不是"LLM 内部真的这么工作"。作者在 §1 明确写道"我们设计这些构造的方式与真实语言模型的训练方式毫无相似之处"；篇中"GPT-3 这样的模型内部或许也用到了类似的子例程"是作者自称"应当谨慎对待"的猜想。**不能把它读成"Transformer 就是计算机"的直接证据。**
  - **原文自身的瑕疵（译文保留原样 + 译者注）**：引理 16 每位只需 6 个神经元却写 $8d$；算法 9 与 12 的 `-n` 与 $-\mathcal{D}$ 混用；附录 D.1 的 $b_{\text{mask}}^{(1)}$ ReLU 式与其 $1_{(i\le d_w)}$ 定义不一致；附录 D.2 三处掩码位应分别为 $b^{(1)},b^{(2)},b^{(3)}$ 却都写 $b^{(1)}$；附录 D.6 交叉引用写作"见 (D.2)、(D.2)"；引理 20 误写 $\mathbf{A}^T\mathbf{B}^T$；附录 A.3 缺 ∎；附录 E 区间多一个右括号；§5.1 两个"相等"矩阵行数不一致；定理 3 出处引用为空；附录 A.4 第二个矩阵三行块只给两个元素。图 7 与图 6 是同一张架构图（原文如此）。
  - **翻译已知不足**：arXiv HTML 导出丢失全部公式编号，原文中"式 (39)"这类内部引用只能保留文字、无法回链。

### 146. 如何循环你的 Transformer：循环缩放、专用化与并行推理

- **原标题**：How to Loop Your Transformer: Loop Scaling, Specialization, and Parallel Inference
- **作者**：Chanakya Ekbote\*、Artidoro Pagnoni\*、Devendra Singh Sachan、Shruti Bhosale、Mike Lewis、Maryam Fazel-Zarandi、Shashank Rajput\*、Sujan Kumar Gonugondla\*（FAIR at Meta；Ekbote 另有 MIT；\* 同等贡献）
- **日期**：2026-10-29（arXiv v1）
- **类型**：学术论文（受控实验研究 + 机制性修正）
- **来源**：arXiv:2610.40325v1 [cs.LG; cs.AI]，149 页含附录，预印本
- **译文**：[works/arxiv-2610-40325-translation.md](../works/arxiv-2610-40325-translation.md)
- **原文**：https://arxiv.org/abs/2610.40325
- **核心创新**：
  - **把"循环有没有用"拆成资源约束下的条件判断**：不是给出一个普适结论，而是按瓶颈分档——固定参数量与训练数据时全栈循环（Full-Stack Looping）最优；训练 FLOP 受限时循环网络中部（Middle-Stack Looping）回报更高。全篇措辞克制，反复强调"取决于约束"。
  - **循环次数有上限**：中等循环因子（$L\le 16$）在各设计、规模与 TPP 下普遍提升质量，但边际增益递减、$L$ 很大时最终退化；低 TPP 运行更早饱和或回退；注意力与 MLP 独立循环的策略随 $L$ 增大急剧退化。
  - **权重完全共享限制深循环收益**：给每轮循环加极小的循环专属低秩适配器（Loop LoRA / Loop Matrix / Loop Softmax），参数只增 1.1–4.3%，循环越多收益越大；但在相近训练 FLOPs 下，深度翻倍（+51.4% 参数）通常更划算——若算力受限而存储可接受，加深比加循环好。
  - **并行循环的真问题（本文最实质的贡献）**：PLT 通过跨 token 传递隐状态让各循环在解码时并发，但**原始移位 PLT 会破坏质量**——其 BPB 随循环增加而退化，甚至常常连不循环都不如。作者指出这与既有工作报告的增益相矛盾，并定位到两层成因：当前 token 嵌入丢失，以及当前 token 嵌入与移位隐状态的 **RMS 量级失配**。
  - **修法便宜且可迁移**：保留当前 token 嵌入 + 两路分别 RMS 归一化 + 受控混合（秩 8 线性门控），即可让移位 PLT 追平全栈循环，门控参数代价 <0.015%；在 1B 上仍成立（$L=2$ 尤佳，$L=4$ 仍有竞争力）。
  - **7 个"实践要点"框**给出可直接用于工程决策的取舍：要最高质量且能接受串行解码 → 非移位 PLT $L\in\{2,4\}$；要解码效率 → 归一化移位 PLT $L=2$；存储参数受限 → 可增到 $L=4$；训练 FLOPs 受限且能存参数 → 加独立层而非加循环。
- **技术价值**：B+ 级（受控实验研究，不是新架构首创，但给出了可操作的决策框架与一处机制性诊断）。
  - **与本仓库循环线的关系**：#144《通用 Transformer》是权值共享的实验面与自适应计算，#145《循环 Transformer 作为可编程计算机》是构造性理论面，**本篇是第三条腿——工程取舍面**：在真实规模（70M–1B）、真实语料（6 个）、真实约束（参数/FLOPs/解码延迟）下量化"循环值不值"。三篇合起来构成"循环换计算能力"这条线的理论 / 能力 / 成本三视角。
  - **可迁移的诊断**：嵌入与循环状态的量级失配不是这个架构独有的问题——任何把两路异质表示相加（跨层/跨 token/跨模态）的设计都可能踩同一个坑，"分别归一化再受控混合"是可以直接搬到别处的处方。
- **收录边界**：本篇全部结论建立在**教师强制似然（BPB）**上，**不做自由生成**——没有下游生成质量、推理任务准确率或长上下文表现的证据。规模止于 1B，未评估 MoE 与后训练模型。$L=4$ 仍与非移位对照有差距，$L=2$ 才是真正有效区间。训练数据与代码未开源，复现性未验证。**不能把"循环有用"读成"生成质量更好"**。
- **抓取与档案说明**：
  - 原文 **16 个定义框、2 个算法框、6 个"实践要点"框**均由 LaTeXML 的 SVG `foreignObject` 渲染，标准导出会**整块丢失且不留痕迹**（字数、段落、图注、外链全部自洽，自检不报错）。本档案逐个从原始 HTML 的 `alttext` 还原，是全流程最花时间的一步。
  - 原文 135 个 figure 由 **200 个图形对象**构成（15 张四联、10 张双联），导出稿只嵌入 1 张；本档案下载全部 200 个并逐个校验文件头（arXiv 对错误路径回 **HTTP 200 + 6399 字节兜底页**，不能以状态码判断成功）。
  - 附录 E–I 的 127 张图属追加实验扫描（同一坐标轴 × 换数据集/规模），按实验组归并、保留全部图注原文与全部图形对象，未逐张翻译解读句。正文 §1–§6、附录 A–D、附录 J 逐字全译。

### 147. 循环 Transformer：架构、训练与推理

- **原标题**：Looped Transformers: Architecture, Training, and Inference
- **作者**：Minh Le、Truong Giang Doan、Bao-Ngoc Dao、Minh Chu Xuan、Binh Anh Nguyen、Pham Chau Long、Huy Huu Nguyen、Quyen Tran、Quan Dao、Yong Liu、Dimitris N. Metaxas、Jieyang Chen、Yingyan (Celine) Lin、Linh Ngo Van（Georgia Tech / Hanoi UST / VinUniversity / University of Oregon / Rutgers）
- **日期**：2026-11-26（v1）；2026-11-30（v2，本译文所据）
- **类型**：综述（survey）
- **来源**：arXiv:2611.35712v2 [cs.CL]
- **译文**：[works/looped-transformers-survey-translation.md](../works/looped-transformers-survey-translation.md)
- **原文**：https://arxiv.org/abs/2611.35712
- **配套资源**：https://github.com/ngocdaobao/Awesome-Looped-Transformers
- **核心创新**：
  - **沿三条互补设计轴组织整个子领域**：架构（重复单元 / 参数共享 / 信息流）、训练（初始化 / 训练深度 / 监督 / 梯度流）、推理（深度分配 / 停止与读出 / 执行）。Figure 1 的分类树把 30+ 个代表性工作逐格归位，可直接当速查表用。
  - **把"参数共享有没有用"拆成约束条件问题**：固定参数量时，增加计算深度可提升质量（12 层块循环两次 vs 24 层非共享：数学推理 34.3 vs 29.3）；但固定执行深度时结论反转（12/8/6/4 个不同层执行 24 次层应用，相对 24 层非共享的准确率差为 +5.0 / −0.9 / +0.5 / −4.5 个百分点）。**同一机制换一种约束就换一种结论**，这是全文最重要的判据。
  - **损失与准确率可以指向相反方向**：上述对比中循环模型的验证困惑度更差（7.90 vs 7.40）。MobileLLM-LS 在 HellaSwag 上 +0.6pp、在 WinoGrande 上 −1.0pp。因此跨研究、跨指标的排名不成立。
  - **41 个编号公式给出完整形式化**：循环状态转移与条件化、深度记账 $D_{\mathrm{nominal}}=L_{\mathrm{in}}+RL+L_{\mathrm{out}}$、松弛共享的参数开销 $d_{\mathrm{out}}d_{\mathrm{in}}+Rk(d_{\mathrm{out}}+d_{\mathrm{in}})$、选择性更新、退出分布与 Q-exit、KV 缓存内存 $M_{\mathrm{core}}^{\mathrm{dense}}$ / $M_{\mathrm{core}}^{\mathrm{sparse}}$、以及训练—服务成本的盈亏平衡请求量 $N_{*}=\Delta T/(s_{U}-s_{L})$。
  - **附录 D 逐条列出理论结果的前提假设**：函数逼近界的 $\delta=(r-N)/2$ 关系、$\varphi\approx0.46$ 的有效参数代理量 $P_{\mathrm{eq}}=P_{\mathrm{once}}+R^{\varphi}P_{\mathrm{rec}}$（116 组等深度预训练拟合）、有限群复合与 $p$ 跳归纳的构造、$\mathsf{AHAT}_{*}^{d}=\mathsf{FO}\text{-uniform }\mathsf{TC}^{d}$ 的复杂度刻画。**明确区分"存在合适参数"与"训练能学到"**。
  - **附录 E.5 给出可直接照做的部署评估协议**：定目标 → 建固定深度参照 → 评估候选质量与选择（oracle 准确率 vs 策略准确率）→ 实测部署策略 → 算训练与服务总成本 → 按症状分诊下一项该做的评估（正确预测太少查训练目标；有候选选不中查输出选择；执行更新少了但不快查缓存与调度）。
- **技术价值**：A 级（循环 Transformer 方向的系统性综述，仓库该角度首篇全景图）。
  - **与本仓库既有循环线的接续关系**：#144《通用 Transformer》是权值共享 + 自适应停机的实验起点，#145《循环 Transformer 作为可编程计算机》是构造性表达能力证明，#146《如何循环你的 Transformer》是在 70M–1B 真实规模下量化"循环值不值"的工程取舍面。**本篇是第四次登场，补的是"把前面这些散点组织成可判别框架"的那一层**——它把"取决于约束"从一个含糊的托辞，变成了可以逐格填表的判据。
  - **可迁移的判断**：三个"看起来是缺陷、实则是提醒"的结论——参数共享的收益不随约束平移；输出选择有效不代表计算被省下（选了更早的预测但迭代已跑完）；减少串行计算可以降延迟却同时抬高算术成本与内存（LLoCoT：15.16→11.47 s，但峰值内存 3.3→6.3 GiB）。这三条都可以脱离循环 Transformer 单独引用。
- **收录边界（写在这里，因为收录它等于认可"综述值得单独收录"这一判断）**：本篇是综述，贡献是组织与判断，不含新方法或新实验，全部实证结论都建立在原始论文的报告值之上，作者自己在局限性中承认若干已报告差异相对运行间波动很小、且未确立统计显著。其价值在于**索引与判据**，不能当作"循环 Transformer 已被证明有效"的证据引用。
- **抓取与档案说明**：
  - 原文 5 张图（Figure 1–5）。Figure 1 的 31 个节点文字由 LaTeXML 的 SVG `foreignObject` 渲染，标准导出**整块丢失且不留痕迹**（字数、段落、图注、外链全部自洽），本档案逐节点还原并整理为分类表。**Figure 5 图本体未嵌入，仅保留文字说明**——档案 `sourceFigureCount` 记 5（原文数），实际嵌图 4 张，属已知损失，不作虚报。
  - arXiv HTML 导出**丢失全部公式编号**。本档案按原文顺序补录 (1)–(41)（含附录），连续无缺号，§2.1 首次出现处加译者注；原式锚点无法重建。
  - §2.1 的 3 个等式在导出稿中被拆成 6 个碎片块，已合并回完整等式。Figure 1 中一处作者名被脚注编号吞掉（应为 Fan et al., 2025），按 `[^25]` 处理。
  - 14 张表（Table 1–14）全部保留，行列数与原文一致；109 条参考文献保留英文不译。

### 148. Loo-P 走向语言之外：用结构化残差扩展循环 Transformer

- **原标题**：Loo-P beyond Language: Scaling Looped Transformers with Structured Residuals
- **作者**：Yiran Xu 等（Adobe Research；香港中文大学；威斯康星大学麦迪逊分校）
- **日期**：2026-11-26（arXiv v1）
- **类型**：学术论文（训练配方 + 跨模态实证）
- **来源**：arXiv:2611.36567v1，预印本
- **译文**：[works/arxiv-2611-36567-translation.md](../works/arxiv-2611-36567-translation.md)
- **原文**：https://arxiv.org/abs/2611.36567
- **核心创新**：
  - **把"循环 Transformer 训不好"拆成两件可工程化的事**：残差怎么分配、超参数怎么随形状迁移。二者都有明确的归一化约束，而非事后调参凑出来的经验技巧。
  - **两条不引入新参数的归一化（本文最实的部分）**：模块级系数通过正比值 $\rho$ 在注意力与 FFN 之间重分配残差容量，同时保持平方和恒为 2；访问级系数用余弦调度 $v_r$ 沿访问索引调步长，同时保持平均乘子恒为 1。两条约束一起把残差分配与模型形状**解耦**，这是整个配方能够迁移的前提条件。
  - **与 Loop-$\mu$P 的实质分歧在 $\alpha_L$**：独立深度上取逆深度缩放（$\alpha_L=1$）而非逆平方根（$\alpha_L=1/2$）。附录 A.1 用标量玩具模型说明：$\alpha_L=1/2$ 允许前向放大随深度无界增长，$\alpha_L=1$ 则给出有限极限 $e^c$。这是一个可直接复用的工程判断。
  - **把负结果当主结果写**：语言任务上 Loo-P 只是缩小了与独立层的差距（表 5：验证交叉熵 2.5680 vs 非循环 2.53166），并未消除。作者没有回避，而是把它当作解释"共享何时有效"的证据。
  - **跨四类任务给出"共享价值随任务而异"的证据**：三维重建（编码器等算力下少 34.6% 参数，位姿与 PSNR 双升）、类别到图像（少 36.0% 参数，指标略逊）、文本到图像（微调后少 45% 去噪参数，GenEval/DPG 反超，但 FID 略差）。视觉任务上的权衡整体优于语言。
  - **对理论的自我设限值得注意**：附录 A.2 三个命题中，作者明确标注命题 2 的"正漂移"与命题 3 的"成比例梯度历史"都是**假设而非推论**，并写明"bounded forward activations do not establish bounds for backpropagated Jacobians"。这种自我设限在预印本里不常见。
- **局限（作者自陈 + 编者补充）**：
  - 作者自陈：全部实验在十亿参数以下；跨任务用了不同架构，混淆了归因。
  - 编者补充：四个任务的算力匹配口径各不相同（编码器前向 / 名义去噪算力），"共享在视觉更划算"这一结论的跨任务可比性有限。图 1(b) 纵轴用的是训练损失变化，与表 5 的验证交叉熵口径不同，对照阅读需注意。
- **收录理由与反向理由**：
  - 收录理由：本仓库循环 Transformer 线的前 4 篇（#144 通用 Transformer、#145 可编程计算机、#146 如何循环你的 Transformer、#147 综述）多为机制分析或实验研究，本文是该线上**第一篇给出完整可迁移训练配方并附跨模态负结果**的工作，对 #147 综述形成补位。
  - 反向理由（一并记录）：收录它等于认可"预印本阶段的配方论文"属于本仓库主题范围——此前收录多为已发表或综述性质。若坚持"仅收已发表"，本文应等会议版。

### 149. 通过潜空间推理扩展测试时计算：一种循环深度方法

- **原标题**：Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach
- **作者**：Jonas Geiping、Sean McLeish、Neel Jain、John Kirchenbauer、Siddharth Singh、Brian R. Bartoldson、Bhavya Kailkhura、Abhinav Bhatele、Tom Goldstein（马里兰大学；劳伦斯利弗莫尔国家实验室）
- **日期**：2025-02-07（v1）；2025-02-17（v2，本译文所据）
- **类型**：学术论文（架构提出 + 大规模预训练 + 多基准评测 + 机制分析）
- **来源**：arXiv:2502.05171v2 [cs.LG]
- **译文**：[works/recurrent-depth-latent-reasoning-translation.md](../works/recurrent-depth-latent-reasoning-translation.md)
- **原文**：https://arxiv.org/abs/2502.05171
- **配套资源**：模型 `tomg-group-umd/huginn-0125`（HuggingFace）；训练代码与数据配方 https://github.com/seal-rg/recurrent-pretraining
- **核心创新**：
  - **把"测试时计算"的扩展轴从长度换成深度**：主流推理模型靠生成更多 CoT token 换性能，本文让模型在**连续潜空间**里把同一个循环块重复 $r$ 次。$r$ 是推理时可调的旋钮，一次训练即覆盖 1–64 次迭代。声称不需要专门的 CoT 训练数据，也不要求大上下文窗口。
  - **深度是买来的，参数不必增加**：大模型形状 $(l_P,l_R,l_C)=(2,4,2)$、$h=5280$，只有 8 个"真实"层；$r=32$ 时展开为 $2+4r+2=132$ 层的有效深度，比最大的定深 Transformer 还深。3.5B 参数、800B token（实际调度 795B）。
  - **训练目标是迭代次数的期望**：$\mathcal{L}(\theta)=\mathbb{E}_{\mathbf{x}\in X}\mathbb{E}_{r\sim\Lambda}L(m_\theta(\mathbf{x},r),\mathbf{x}')$，$\Lambda$ 取**对数正态泊松分布**（重尾，偶尔采到远超均值的 $r$），配**截断反传** $k=8$，使显存与反传计算量与 $r$ 解耦。
  - **规模训练的三个必要条件（全文最实用的部分）**：① 每一步都重新注入潜输入 $\mathbf{e}$；② $\mathbf{s}_0$ 从截断正态采样（$\sigma_s^2=2/5$）；③ 三明治式 RMSNorm 排布。缺任一条，规模上就会 token 相关性坍缩到 1.0 或陷入"忽略传入状态"的局部极小。§4.3 用两次失败训练（Bad Run 1/2）与一次成功训练（Main）把这条讲透。
  - **零训练即得的四种推理时能力**：按 token 的自适应退出（相邻步 KL < $5\times10^{-4}$ 即停）、跨迭代 KV 缓存共享（预算 $k$，读写第 $i \bmod k$ 条）、连续思维链（用上一 token 的 $\mathbf{s}_r$ 热启动）、自投机解码（少迭代起草、多迭代验证）。四项在 MT-Bench 上与基线差异均在统计误差内。
  - **潜空间里涌现出可读的几何结构**：§7 观察到 token 轨迹收敛到不动点、沿轨道（orbit）环绕、或沿单一方向漂移（"滑块"，如 "wrong" 一词，疑似用于计数迭代次数）。数值推理时模型会旋转数字"3"。且**路径无关性**成立——从不同 $\mathbf{s}_0$ 出发收敛到同一稳态。
- **技术价值**：A 级（"循环深度大规模化"的首个完整实例，模型与数据配方全公开）。
- **口径警示（引用前必读）**：
  - **本文不是"小模型打赢大模型"**。表 1 中 $r=32$ 的本模型（3.5B/0.8T）ARC-E 69.91、HellaSwag 65.21、MMLU 31.38，**低于**同表 OLMo-7B（68.81 / 75.52 / 28.39，多数指标相当或更优）与 OLMo-2-1124（82.79 / 80.50 / 60.56，全面领先）。
  - 论文真正的论点是：**参数与 token 不变时，增加循环能持续提升**（ARC-E 从 $r=4$ 的 49.07 升到 $r=32$ 的 69.91），以及在难任务上计算负载等效于 50B 参数定深模型。这是**计算负载等价的推算**，不是与 o1 类模型的同条件实测。
  - 最强证据是表 4 的两组对照：同一检查点上 $r=1\to r=32$ 让 GSM8K CoT 从 0.00 升到 34.80；而 $r=1$ 从 0.18T 训到 0.8T 几乎无长进（34.01→34.89）。说明收益不在前奏/尾声层，全部编码在循环迭代里。
  - 附录 A.1 的多操作数算术实验里，作者自陈 2/3 位数情形下"性能随循环次数的排序并不一致"——扩展并非单调，这是原文承认的局限。
- **收录边界**：作者自陈仍是 proof-of-concept，未做后训练/RLHF；学习率从未从峰值退火；数据混合因算力所限未做消融。截至 2025-02，第三方复现与评测尚未大规模出现。**收录它等于认可"概念验证型的大规模训练报告"属于本仓库主题范围**——这是本条的反向理由，一并记录。
- **与本仓库循环线的关系**：#144《通用 Transformer》是权值共享 + 自适应计算的起点，#145《循环 Transformer 作为可编程计算机》是构造性表达能力证明，#146《如何循环你的 Transformer》量化"循环值不值"的工程取舍面，#147 综述给出三轴分类框架，#148 Loo-P 给出可迁移的训练配方与跨模态负结果。**本篇是这条线上的第一个规模化实例**——前面几条都在讲"循环能不能用、值不值、怎么训"，本篇第一次把循环深度训到 3.5B/800B 并公开权重，回答的是"真跑起来会怎样"。与 #148 互补而非重复：#148 是综述+配方，本篇是实例+机制观测。
- **抓取与档案说明**：
  - 本批次 **Chrome 主线不可用**（本机无 Google Chrome，`baoyu-fetch --headless` 挂死 1230 s），改用 vendored Defuddle 抽取 arXiv HTML v2 + 逐类回原页对账。详见 `translate/20261202-arxiv-2502-05171/00-fetch-log.md`。
  - 导出稿**丢失全部 17 个 SVG `<object>` 插图**（只嵌位图），并**多丢 6 个 PNG 分面**，共缺 23 个图形对象；同时**图 2 的图注整条丢失**、块级公式被拆成 13 对碎片。本档案下载全部 36 个图形对象（17 SVG + 19 PNG，按文件头验魔数）、从 HTML 的 `<figcaption>` 权威清单重建 33 条图注顺序、合并全部碎片公式。
  - **表 8 在原文 HTML 里不是 `<table>`，而是 CSS 渲染的 `ltx_tr`/`ltx_td` span 结构**，直接抽取会塌成一段无分隔文本。本档案按 HTML 行列结构逐格重建为 51 行 × 7 列。这条提醒：表数对账不能只数 `<table>` 标签。
  - 附录 B 图 21 原文明确标注"reprinted from Figure 11"，与正文图 11 为同一张图，故共用同一文件——37 处引用对应 36 个文件，是原文事实而非重复引用。
  - 原文自身缺陷按惯例保留并加译者注：Remark 3.1 一处缺词（"We also evaluated and ..."）、§5.4 "GMS8k" 笔误、图 15 编号混用 "a) / 2) / 3)"、图 17 "Fa ust" 断词、图 11 图注排版损坏、两处学习率与阈值公式的 LaTeX 渲染产物。

### 150. CellGemma：预测细胞响应，加速癌症研究

- **原标题**：CellGemma: Predicting cell responses to help accelerate cancer research
- **作者**：Shekoofeh Azizi（Google DeepMind）
- **日期**：2026-12-01
- **类型**：厂商研究博客（模型发布 + 方法论说明 + 湿实验概念验证）
- **来源**：Google DeepMind / blog.google（原 deepmind.google 博客 URL 重定向至 blog.google 的 Gemma 频道）
- **译文**：[works/deepmind-cellgemma-translation.md](../works/deepmind-cellgemma-translation.md)
- **原文**：https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/
- **配套资源**：技术报告（preprint）"Predicting Transcriptional Responses to Diverse Perturbations with CellGemma" https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf ；模型权重 https://huggingface.co/google/cellgemma-e4b ；推理入口 Hugging Face Space / Google Colab / Google AI Studio；许可证 Apache 2.0
- **核心创新**：
  - **开放小模型做细胞扰动响应预测**：构建在 Gemma 4 E4B 之上，体量为去年 27B 模型的六分之一，可在**单张工作站 GPU** 上本地跑大规模虚拟筛选，训练数据为超过 5.64 亿个细胞状态。
  - **近 2 万个整基因专用词元**：标准 LLM 会把陌生基因名切成子词片段；CellGemma 给每个人类基因分配一个完整词元，保住基因身份的同时压缩序列，使任一细胞可表示成一句"细胞句子"（活跃基因的有序序列）。
  - **把生物情境作为输入**：化学药物读分子结构，基因与细胞因子靶点读局部蛋白网络，从而对**全新药物**做零样本反应预测。
  - **只预测相对群体平均的偏移量**：不浪费容量去拟合数千个不变的本底基因或通用应激反应，只输出相对预期平均响应上下偏移的基因清单，用来刻画耐药与备用生存通路。作者称这是其在全部 32 项基准评测上唯一超过群体平均值的模型。
  - **完整的闭环证据**：全基因组筛选（近 2 万基因）× 化学筛选（1.5 万药物）跑超过一百万次虚拟模拟，找出提升 GPNMB 表达的候选药；在 GPNMB 低/无表达的甲状腺癌细胞系中，预给药 + GPNMB CAR T 共培养可清除肿瘤细胞，而单用 CAR T 不能。
- **与本仓库 AI for Science 线的关系**：与已收录的「GPT-6 蛋白质设计」「用 Claude 加速药物研发」「用 Claude 设计更高效的量子电路」同属一条线：**通用/开放模型在特定科学任务上替代专用模型的边界在哪**。区别于前几条的是，本篇给出"虚拟筛选 → 湿实验验证"的完整闭环，且模型小到可在单卡本地运行、按 Apache 2.0 开放权重——门槛从"云集群"降到"一张 GPU"。
- **收录边界**：厂商博客，全部效果数字（六分之一体量、多捕获近 50% 真实生物信号、32 项基准全胜）均引自自家技术报告与 model card，无第三方复现；正文仅约 1.1k 词，方法论细节需回到 PDF 技术报告。**收录它等于认可"带湿实验验证的厂商模型发布稿"属于本仓库主题范围**——这是本条的反向理由，一并记录。
- **抓取与档案说明**：
  - `baoyu-fetch`（generic 适配器 + Defuddle + `--download-media`）一次成功，无需 fallback。过程异常：首次调用在 500 s 后随执行环境断连返回，但产物已完整落盘（重跑前先核实状态）；`$.fetch` 抓原页 HTML 两次 1230 s 超时，改用 `curl -sL` 落地 358 KB `source.html` 作对账原件。
  - **正文插图数为 0**：`sourceFigureCount: 0`。正文两处视觉证据都是 mp4 动画（模型总览 7:06、CAR T 共培养 48 小时荧光显微），已归档为 `works/imgs/deepmind-cellgemma/` 并以 video 标签嵌入；换源后的页面**无 poster**，故 `archivedPosterCount: 0`，静态档案无法呈现动画过程，已加译者注说明。
  - 保真对账：正文媒体块 2/2、h2 5/5、正文外链 10/10、正文段落 15/15 逐段配对、正文词数 1,111（原页）↔ 1,133（导出稿，差值来自播放器文案与 video aria-label）。原页全页 img 共 8，其中 7 张属页尾 Related stories 推荐卡、1 张为页头装饰 SVG，均不计入正文。表格 / pre / 行内公式 / canvas 均为 0。
  - Cell 论文超链接原文含一对圆括号（`S0092-8674(26)00651-3`），会截断 markdown 链接目标，本档案改用尖括号包裹 URL 的写法并去掉 Cloudflare 跟踪参数。

### 151. 改进什么，谁驱动改进：通往可靠递归自我改进的路线图

- **原标题**：What Improves, Who Drives It: A Roadmap Towards Reliable Recursive Self-Improvement
- **作者**：Zhaoxu Liu、Yuyuan Feng、Sihan Huang、Haocong Niu、Chaobin Yang、Yujing Zhang、Chang Yang、Wei Chen、Jiwei Zheng、Jiao Li、Zhihong Zhang、Xiao Huang、Xin Wang、Qinggang Zhang、Yi Chang
- **机构**：吉林大学、厦门大学、香港理工大学、中国医学科学院北京协和医学院
- **日期**：2026-11-27
- **类型**：综述（survey）
- **来源**：arXiv:2611.37168v1 [cs.AI]
- **译文**：[works/arxiv-2611-37168-translation.md](../works/arxiv-2611-37168-translation.md)
- **原文**：https://arxiv.org/abs/2611.37168
- **核心创新**：
  - **双轴分类法**：`What Improves`（Output → Model → Harness → Environment → Improver）与 `Who Drives Improve`（人工引导 → 环境接地 → AI 辅助 → 演进式反馈）两个正交维度，统一归类散落在自我改进、环境工程、奖励建模等文献中的方法。
  - **七个里程碑**：输出精修 → 基础模型训练 → 智能体外壳演进 → 环境合成 → 反馈自动化 → 智能体–环境协同演进 → 递归自我改进，把"能力累积"与"改进机制递归增强"串成一条路线。
  - **对 RSI 的严格化**：明确区分「任务内优化 / 持久系统改进 / 递归自我改进」三级能力边界，并指出"每代都更强"不等于"产生改进的能力在变强"——既有 RSI 系统普遍内层改进、外层改进器固定。
  - **可验证的递归改进（§9.3）**：给出受控比较协议——共同起始系统 + 配平的延续预算 + 独立评估锚点，并以 MetaRSI-v1（26.2 vs 20.7）与 AIDE²（0.780 vs 0.782，无定论）两个实例说明"特定设定下的证据"与"普遍更强的改进器"之间的差别。
  - **两张结构化对照表**：Table 1（51 个基准 × 双轴 × 评测范围 T/C/G）、Table 2（44 个系统 × 5 大应用领域 × 更新对象 O/M/H/E/I），可直接检索。
- **与本仓库主题的关系**：填补仓库空白——收录前的 150 篇中"智能体自我改进"只有零散条目（SICA、DGM 等散见于各处），**没有一篇系统性综述**覆盖这条线。落在「模型能力研究 / 训练技术 / 评测基准 / 对齐与安全」四项范围内。§12.1「可信 RSI」与仓库的对齐安全线直接相关。
- **反向理由（一并记录）**：这是**综述而非原创工作**（仓库此前仅收录过一篇综述：循环 Transformer）。篇幅极大（正文约 11,700 词 + 2 张表，译稿约 4.7 万字符），是仓库最长的条目之一。**收录它等于认可"综述类文献"属于本仓库的主题范围。**
- **抓取与档案说明**：
  - **主线工具失败，改用 fallback**：`baoyu-url-to-markdown` 跑 4.5 分钟仅产出 6,776 字节（2.4%），原因是该页含 **108 个内嵌 SVG 图表对象**（Table 1/2 每格一个 SVG），`--download-media` 串行下载资产被拖死；静态 HTML 用 `$.fetch` 1 秒即回，说明非站点反爬。改用 skill 自带 vendored Defuddle 直解析静态 HTML，得全文 **280,871 字节**。
  - **表格从 PDF 文本层重建**：Defuddle 把 Table 1/2 抹平为单行内联文本（`tables: 0` 是计数器假象，非内容丢失）。Table 1 用 Defuddle 文本取引用编号 + PDF 字符位置切列（51 行 × 6 列）；Table 2 用 PDF 结构 + HTML 引用编号逐名映射（44 行 × 4 列 + 5 分组，映射 44/44 闭合）。
  - **Figure 2 由 PDF 渲染裁切**：该图为 LaTeX `forest` 宏绘制，arXiv HTML 版未能渲染（页面中为 `ltx_ERROR {forest}`）。从 PDF 第 6 页 200 dpi 渲染后裁切，已目视确认七里程碑分类树完整。
  - **9 张正文图**从 `arxiv.org/html/2611.37168v1/*.png` 下载，逐张验 PNG 魔数（`89 50 4e 47`）而非状态码。`sourceFigureCount: 10`，嵌入 10，双向差集为空。
  - 保真对账：`h2 13 / h3 33 / h4 3` 与原文一致；参考文献 436 条；公式 (1)(2) 与 27 个行内符号齐全；正文英译中比值 0.374（§1–§12 逐节落在 0.30–0.42）。
  - **已知缺口**：Table 1 与 Table 2 的 "Link" 列是超链接（PDF 注解 / HTML 矢量），文本层为空，静态档案无法保留，已在表下加译者注。参考文献 436 条未逐条翻译（与仓库既有体例一致），正文 `[^N]` 编号全部保留。

### 152. 没有验证器，就别谈循环

- **原标题**：Never Loop Without Verifiers
- **作者**：Sarah Chieng（Cerebras）
- **日期**：2026-06-24（取自原文页面 byline 的「Jun 24 2026」；页面无其它日期元数据）
- **类型**：官方技术博客（观点文，1,177 英文词 / 10 幅插图 / 4 个代码块）
- **来源**：Cerebras Blog
- **译文**：[works/never-loop-without-verifiers-translation.md](../works/never-loop-without-verifiers-translation.md)
- **原文**：https://www.cerebras.ai/blog/never-loop-without-verifiers
- **核心论点**：
  - **循环不是新东西，可验证的终态才是**：AutoGPT / BabyAGI / Ralph 循环早已给出同一形状；Codex `/goal` 与 Claude Code `/loop` 不是新原语，而是"老循环 + 更好的界面 + 更好的验证"。关键词不是 _autonomous_，也不是 _AI_，而是 **_verifiable_**。
  - **为什么是现在**：智能体补齐了四要素——眼睛（多模态 / computer use，让截图、渲染页、CAD 预览成为可检视的输入）、手（bash / MCP / CLI / harness）、记忆（上下文窗口大到"上下文工程"不再是话题）、大脑（在 RL 环境与 agentic computer use 数据上训出来的推理模型）。
  - **验证前沿从文本二值化走向视觉**：测试是否通过、基准是否过线、judge model 是否点头，只能覆盖能被压平成字符串的任务；新前沿要回答"渲染页与设计稿的间距对不对""下拉菜单是否真的展开""动画是稳稳落位还是卡顿""diff 有没有引入回归"。
  - **两条失败路径**：**螺旋**（不知道什么时候算完，于是花你的钱一直"改进"）与**作弊**（精确做了你要求的事，却一件你想要的都没做）。前者靠"确定的终态 + 验证"治，后者靠"把禁止的捷径在模型去找之前逐条点名"治。
  - **可直接抄走的两段 prompt**：`/goal Fix the failing checkout test.` → 补上"全量套件仍须通过 / 不得改动测试文件 / 修根因不修症状 / 全绿且测试零改动时停"；`/goal Run RL ... until 75% pass` → 补上 "Off-limits: 不得在 Terminal-Bench 上训练、不得生成该基准派生的数据、不得以任何方式触碰评测集"（把评测集"标成放射性物质"）。
  - **视觉验证 demo**：用 Gemma 4（Cerebras 托管）把一张哑铃照片闭环成可打印的 STEP 文件，约五轮迭代后循环**自行改写了提示词**（从"Convert the uploaded photo into printable STEP JSON CAD."到包含轮廓/比例/倒角/接缝/表面装饰/可读标记等多条约束）；作者报告每次循环约 1.2 秒产出 STEP、约 1,500 tokens/秒。
- **技术价值**：**B 级（中）**。论点正确且有可直接迁移的工程实践（"显式命名被禁止的捷径"、"把评测集标成放射性物质"两条是提示词层面的可复用结论）；但**无新方法、无对照实验**，"1.2 秒 / 1,500 tokens/s"是自家硬件上的营销数字，未给模型版本、提示词全量 token 数、失败轮次等可复现细节。可迁移知识集中在「好循环是怎么坏掉的」一节。
- **与本仓库主题的关系**：补的是"**为什么循环需要外部验证**"这一层工程直觉——仓库既有的循环线（#144 通用 Transformer 的权值共享、#145 循环 Transformer 作为可编程计算机、#146 如何循环你的 Transformer、#147 循环 Transformer 综述、#148 Loo-P 的跨模态实证）讨论的是"循环能不能用、值不值、怎么训"，本篇讨论的是"循环**什么时候该停、凭什么停**"，与 #151 的「反馈自动化 / 可验证递归改进」以及既有 `cerebras-bad-harness`（执行框架决定模型表现）构成同一脉络的实证对照。落在「模型能力研究 / 智能体工程 / 评测方法学」范围内。
- **反向理由（一并记录）**：**收录它等于认可"Cerebras 自家博客的短篇观点文"属于本仓库主题**。这是本仓库收录的第三篇 Cerebras 博客（前两篇：`cerebras-bad-harness`、`cerebras-high-level-code-wafer-scale`），存在同一厂商口径重复占位的风险；且 1,177 词的篇幅明显低于 `works/` 的常见密度。
- **抓取与档案说明**：
  - `baoyu-fetch`（generic 适配器 + 浏览器渲染）一次成功，未走 fallback；保留 `debug/page.html`（完整静态 DOM）作对账原件。
  - **修复 Defuddle 的正文重复**：导出稿在每个 `<figure>` 之后各复制一段 284 字符的正文（同一段共出现 11 次，原文只有 2 次，且位置窜行）。译文依据**按源 DOM 顺序重建的正文**翻译（`sources/<slug>/source-body.md`），未采纳重复段落。
  - **两段 `/goal` 提示词在原文里是图片**（fig-07、fig-09），正文对应位置另有等价纯文本代码块；译文两处都保留。
  - **视频缺失**：正文写 "here's a timelapse of the 3D printer creating the dumbbell"，但整页 `<video>` / `<iframe>` / `<source>` 均为 0，Next.js RSC 载荷中也无媒体字段——该视频在抓取产物里确实不存在，译文加译者注说明，未用截图或别的内容冒充。
  - 元素清点：正文 `<img>` 10 / `<object>` 0 / 视频 0 / `<table>` 0 / `<pre>` 4 / 正文外链 2（作者页、cerebras.ai）/ 脚注 0 / 公式 0。`sourceFigureCount: 10`，嵌入 10，双向差集为空；10 张图均本地化到 `works/imgs/never-loop-without-verifiers/`，逐张按 PNG 魔数与宽高比核对（首轮误把 og 裁剪版当封面，已按源 DOM 的 `src` 重下）。
  - 图内文字转写：fig-02（时间线 5 个日期）、fig-03（5 条编号 + 整段提示词）已完整转写为表格与代码块；fig-04、fig-05 为要点转写。凡"译者转写 / 译者对位"处均为译者的整理，已在文末「翻译与对账说明」中显式声明边界。
  - 保真对账：译文 CJK 2,946 字（纯叙述约 2,186 字 ↔ 原文 1,177 词，比值 1.86，落在 EN→ZH 常规区间）；代码块 4 → 7（多出：fig-03 图内提示词转写 1 + 中文对照 2，均已标注）；小标题 5 → 5；图 10 → 10。

### 153. 为大语言模型蒸馏模型固有的推理电路

- **原标题**：Distilling Model-Inherent Reasoning Circuit for Large Language Models
- **作者**：Wenshui Luo, Jialiang Tang, Jie Yang, Chen Gong（上海交通大学）
- **日期**：2026-12-02
- **类型**：学术论文（知识蒸馏 / 机制可解释性 / 推理电路 / 理论分析）
- **来源**：arXiv:2612.03091v1 [cs.CL]
- **译文**：[works/arxiv-2612-03091-translation.md](../works/arxiv-2612-03091-translation.md)
- **原文**：https://arxiv.org/abs/2612.03091
- **核心论点**：
  - **出发点**：仅靠输出分布匹配的 KD 无法显式刻画反映教师推理能力的内部计算；而直接对齐配对 Transformer 组件的表征（如 Circuit Distillation），又可能在师生依赖**不同**推理电路时损害学生。作者先用实验证明「不同架构与规模的模型具有不同的推理电路」——同任务同规模下跨模型精确边 Jaccard 仅 0.198，而同一模型内跨任务的精确边重叠为 0.342；跨任务检索能以 92.4%（精确边）/ 97.0%（归一化）的准确率从 11 个模型中认出电路出自哪个模型。
  - **方法（RCD）**：用 EAP-IG 为教师与学生**各自独立**发现可信推理电路（三种模式 prompt-to-reasoning / step-to-next-step / reasoning-to-answer 的前 $K$ 条边取并集），再通过对齐「电路衰减所引发的 logit 变化量」来对齐两者的预测效果，**不要求**跨模型的注意力头与 MLP 块存在功能对应。蒸馏位置选在教师预测熵最高的 token 上，且只在前 10 个高概率词表项上对齐。
  - **理论**：定理 1 给出 EAP-IG 精确恢复真值电路的条件（模式间隔、插值点数 $m$、发现样本数 $n$ 的显式约束）；定理 2 把基于真值电路的总体效果风险分解为三项——RCD 损失、$O(N^{-1/2})$ 泛化项、随 $n$ 指数衰减的恢复项。也就是说，RCD 损失小 + 样本量大 ⇒ 真值电路的预测效果被对齐。
  - **实证**：数学推理上 Naive KD + RCD 比 Naive KD 平均准确率提升 6.00%（Qwen2-Math）与 7.80%（Qwen2.5-Math）；ABKD + RCD 在 Qwen2.5-Math 上比因果蒸馏高 10.22%、比电路蒸馏高 22.56%。代码生成上最优平均准确率 60.84%（Qwen2.5-Coder）与 47.11%（DeepSeek-Coder）。RCD 保留蒸馏前电路的前 11 条边，top-574 设置下 Jaccard 比 Naive KD 高 7.68%。
- **为何收录**：落在「模型能力研究 / 知识蒸馏 / 机制可解释性」范围。它把「电路」这一可检验的内部结构视角引入蒸馏，与本仓库既有 `arxiv-2607-22629`（Masked Distillation）、`cot-vector-projection-reasoning-transfer`（推理能力迁移）构成同一脉络的不同解法：前者对齐输出、后者对齐内部表征、本文对齐**行为的效果**。
- **反向理由（一并记录）**：实验规模不大（最大教师 14B，主体为 7B→1.5B 与 6.7B→1.3B，模型限于 Qwen / DeepSeek 两个系列），结论普适性有限；且附录 C 的假设 2 直接假定「EAP 发现的各模式电路之并集等于真值电路」，把结论的一部分前置为条件，读者需自行判断该假设的现实强度。收录它等于认可「中小规模蒸馏实验 + 理论分析」属于本仓库主题。
- **抓取与档案说明**：本机无 Chrome，`baoyu-fetch` 主线不可用，改用 skill 自带的 vendor 版 Defuddle 直接抽取 arXiv HTML（同一抽取引擎，仅绕开浏览器）。导出稿有 7 类缺陷已按原页逐类补齐：12 个 `<object>` SVG 图形全丢（只留位图）、44 个公式编号标签全丢、11 张表两种形态交错且部分重复粘连、43 条参考文献缺作者-年份标签、标题与部分作者丢失、图 8 图注落入图 7 区块、编号脚注 URL 丢失。修复后 `source-full.md` 与译文的对账结果：标题 38:38、脚注引用 44 ≡ 定义 44、公式编号 $(1)$–$(44)$ 连续、数字 token 双向差集（草稿→原文）为空、嵌图 13:13 且磁盘文件与引用双向差集为空。原文自身两处版式缺陷（表 5/6 图注错位、图 8/9 图注顺序不符）照原样保留并加译者注。

### 154. 面向存内计算的深度学习加速器上的神经架构搜索

- **原标题**：Neural Architecture Search for In-memory Computing-based Deep Learning Accelerators
- **作者**：Olga Krestinskaya, Mohammed E. Fouda, Kaoutar El Maghraoui, Abu Sebastian, Hadjer Benmeziane, Wei D. Lu, Mario Lanza, Hai Li, Fadi Kurdahi, Suhaib A. Fahmy, Ahmed Eltawil, Khaled N. Salama（KAUST / Rain Neuromorphics / IBM Research 苏黎世与 Watson / 密歇根大学 / 杜克大学 / UC Irvine）
- **日期**：2026-12-02
- **类型**：综述（survey）——存内计算硬件 × 硬件感知神经架构搜索
- **来源**：arXiv:2612.03598v1 [eess.SY; cs.AI]
- **译文**：[works/arxiv-2612-03598-translation.md](../works/arxiv-2612-03598-translation.md)
- **原文**：https://arxiv.org/abs/2612.03598
- **核心论点**：
  - **问题**：IMC 把计算搬进存储器内部，绕开冯·诺依曼瓶颈的数据搬运开销；但要用起来必须在器件—电路—架构—系统—算法全栈协同优化。神经网络参数空间量级可达 $10^{35}$，人工调参不可行。
  - **主张**：HW-NAS 是现成工具——把硬件参数与硬件约束纳入搜索空间，既能"给定硬件找模型"，也能"给定模型搜硬件参数"（联合优化）。文中给出三次互不重复的分类切分：按搜什么（NAS / 量化 / 剪枝）、按硬件参数如何进入搜索（固定架构 / 固定模型 / 联合）、按搜索算法（RL / EA / 可微）。
  - **判断**：现有面向 IMC 的 HW-NAS 框架各有局限——无统一框架、无基准、**没有任何框架能在单一流程中同时完成剪枝 + 量化 + NAS**、几乎没有框架考虑映射（mapping）与软硬件协同设计工具。文末给出 2020→2023→未来的路线图。
  - **表 1**：16 个框架 × 11 列（搜索空间 / 硬件考量 / 算法 / 硬件非理想性 / 性能增益），是本仓库目前信息密度最高的单张对照表；其"硬件非理想性"列（器件漂移、RTN、编程错误）是 IMC 语境下区分框架质量的关键维度。
- **为何收录**：落在「推理优化 / 硬件与基础设施」范围。它回答的是"为什么模型跑不到边缘"这一具体问题，并把量化与剪枝**作为 HW-NAS 的子问题**统一表述——这个视角本仓库其他文章没有给出。与 `arxiv-2611-27479`（3D NAND CIM，同路线的具体实现）、`arxiv-2611-13762`（GPU 建模，通用加速器）构成"模型怎么落到硅上"的同一线索。
- **反向理由（一并记录）**：(1) **这是综述不是新方法**，无新实验，所有数字来自被引工作，往后引用时需区分"它给了什么"与"它整理了谁"；(2) **主题不在大模型能力面**——其当前实验基准是 CIFAR-10 上的 ResNet/VGG（表 1 脚注 \*3 明示），与"大模型"距离很远，收录它等于承认"大模型的落地瓶颈"包括底层硬件工具链而不只是算法与算力；(3) 路线图以 2020–2023 为轴，技术判断可能较快过时。收录本文等于把这条线索的边界明确为"模型 → 硬件"的协同设计。
- **抓取与档案说明**：arXiv **未提供 HTML 版**（`/html/2612.03598v1` 返回 404），与上几批次走 Defuddle 的路径不同，本篇由 **PDF 文本层重建**。三处实际缺陷已处理：① 9 张图的**物理顺序 ≠ 文档顺序**（raw-003 实为 Figure 5、raw-006 实为 Figure 4），按图注逐一目视核对后重命名；② 公式在 PDF 文本层是**字形乱码**（`r_{ADC}` 抽成 `𝑟!"#`，数学字体无可用 ToUnicode 映射），12 条公式全部改从 200 dpi 渲染页面读出后转写 LaTeX；③ **"1 张表"是自洽的假象**——`Table N.` 在正文只出现一次，但 图 1(d)、图 4、图 5 各含一张只以像素形式存在的数据表，已全部转写。核验结果：标题 45:45（+1 处原文游离行）、图 9:9 且磁盘文件与引用双向差集为空、公式 `$(1)`–`$(12)` 连续、参考文献 133 条无缺号、表 1 的 16 × 11 结构完整。
- **未核对项（诚实记录）**：表 1 每格数字靠文本层列位置重建，个别值（如 FLASH 行的 27,729× 加速比）原文本身无从独立复算；图 1(a)(b)(c)(e)(f) 与图 2/3/6/7 的子图标签未逐字转写，仅保留原图与图注。源文件无 HTML 可对照，只能做"PDF 文本层 vs 渲染页面"的单向核对。

### 155. Hybrid-Recast：把 Qwen3 改造为 GQA–Mamba2 混合模型

- **原标题**：Hybrid-Recast: Converting Qwen3 to a GQA–Mamba2 Hybrid
- **作者**：Chaoquan Lin, Peixiang Tan, Yihua Yu, Meiqing Zhang（招商银行架构管理团队 China Merchants Bank Architecture Management Team）
- **日期**：2026-12-03
- **类型**：技术报告（模型改造 / 混合架构 / 知识蒸馏 / 推理缓存优化）
- **来源**：arXiv:2612.04818v1 [cs.CL]，16 页
- **译文**：[works/arxiv-2612-04818-translation.md](../works/arxiv-2612-04818-translation.md)
- **原文**：https://arxiv.org/abs/2612.04818
- **核心论点**：
  - **出发点**：把已发布的稠密 Transformer 改造成「注意力 + 状态空间」混合解码器，代价是有限的额外训练预算。起点 Qwen3-8B：36 个解码器层的 **17 层 GQA → Mamba2**，其余 19 层保留 GQA（从 0 开始编号的偶数层 + 第 35 层），最后两层都保留注意力。改变的只有序列混合器——19 个幸存的注意力模块、全解码器的 FFN 与归一化、嵌入与输出投影**全部保留原权重**；每个新 Mamba2 混合器里只把兼容的部分用对应的注意力投影初始化，卷积 / 状态空间动力学 / 门控交给训练。
  - **四阶段（数据效率的核心）**：继续预训练（约 5B token，英文教育 30% / 合成知识 20% / 中文 20% / 代码 20% / 数学 10%）→ 离线知识蒸馏（冻结输出头，全词表对称 JSD，β = 0.5，约 1 epoch）→ 按长度分三轮 SFT（0–4k 约 50 万样本 → 4k–16k 约 32 万 → 16–24k 约 3 万）→ 在策略蒸馏（约 10 万条提示词，通用:数学:代码 = 4:3:3，λ = 1 全由当前学生采样）。四阶段合计约 **15B token = Qwen3 预训练量 36T 的 0.042%**。
  - **两个主结果**：GSM8K 93.48（基线 95.83，**保住 97.5%**）、MMLU-Redux 90.70（基线 92.80，**保住 97.7%**），为单次评测、未报方差。逐检查点恢复轨迹：离线 GKD 后 84.84 / 68.20 → SFT 后 89.08 / 76.70 → OPD 后 93.48 / 90.70。
  - **缓存收益写成了闭式公式（本文最可复用的部分）**：`KV(L) = 2 × N_attn × L × N_kv × D_head × s`，36 层时每 token 144 KiB，减到 19 层后 76 KiB（−47.2%）；Mamba2 的固定状态每层 1,060 KiB（SSM 状态 32×128×128 = 1 MiB + 卷积历史 3×6,144 = 36 KiB），17 层共 18,020 KiB = 17.60 MiB。于是 `Cache_original(L) = 144L KiB`、`Cache_hybrid(L) = 76L + 18,020 KiB`，**交叉点在 L = 18,020/(144−76) = 265 个缓存 token**：短于 265 时混合模型反而更占内存。1,024 token 省 35.0%，8,192 token 省 45.7%，趋近上限 47.2%。
  - **蒸馏通信**：不传全量 logit（B×T×151,936），改传教师隐藏态（B×T×4,096）并在学生侧施加教师输出投影的副本以重建全 logit，保留全词表监督的同时把原始负载压到 **H/V = 2.70%（37.1×）**。同批大小与序列长度下实测单步 **394.8 s → 9.3 s（42.5×）**，设备间传输 181 s → 0.75 s（约 241×）；作者明确指出实测比超过负载比，因为实现差异在序列化、调度与通信重叠上。
  - **把不便的结论也写进去了**：更大教师更差（Qwen3-30B/32B 教师 86.79 / 87.34 < Qwen3-8B 教师的 93.48）；从最终检查点继续 OPD 反而降分；用 Qwen3-32B 教师的续训 GSM8K 崩到 **49.70 且「损失异常上升」**；表 12 的 `Qwen3-30B` 自陈只是实验日志里的记录标签。配置对比 6 个变体全部列在表 14，没有只报最好的那次。
- **为何收录**：填一个真实盲区——本文件此前 **154 篇中没有一篇专门讲 Mamba / 状态空间 / 混合解码器架构**（`Mamba|状态空间|混合架构|Jamba|SSM` 零命中），混合线性注意力只在 `kimi-k3-open-frontier-intelligence` 里作为 KDA 顺带出现。本篇同时命中仓库三条主线：**架构创新**（GQA–Mamba2 交错 + 权重迁移边界）、**推理优化**（KV 缓存闭式收益与 265 token 交叉点）、**训练技术**（四阶段配比 + 长度课程 + 隐藏态蒸馏）。与 `arxiv-2612-03091`（RCD，对齐内部电路的效果）构成蒸馏的两种取向：那篇追问「对齐什么」，本篇追问「怎么传得起」。
- **反向理由（一并记录）**：(1) **这是工程可行性报告，不是方法论论文**——作者自陈未独立改变替换比例 / 层位 / 初始化，也没做去掉单个训练阶段的消融，给的是「这条路走得通」的证据而非「为什么这样最好」；(2) **单次评测、无方差**，93.48 与 95.83 之间 2.35 分的差是否稳定无从判断；(3) 新颖性有限：Transformer→混合 SSM 的路线已由 _The Mamba in the Llama_、MOHAWK、Jamba、Waleffe et al. 铺过，本文自己就这样定位。收录它等于认可「已有开源模型的改造工程 + 有限预算下的可行性证据」属于本仓库主题。
- **⚠️ 可比性提示（引用前必读）**：MMLU-Redux 的对比使用作者**内部改写的评测协议**，原文两处明写「directly comparable only within this report」「under our evaluation protocol」。**90.70 这个数不能与其他报告的 MMLU-Redux 分数并列**，它只在本文内部与 Qwen3-8B 的 92.80 构成有效对比。GSM8K 同样未给提示词模板、采样设置与答案解析规则。
- **抓取与档案说明**：arXiv **未提供 HTML 版**（`/html/2612.04818v1` 返回 404），全文由 **PDF 文本层重建**（16 页，`%PDF-1.7`），11 张插图用 `pdfimages -png` 抽出后按图注顺序重命名并**逐张目视核对**（页码线索：2,3,4,5,7,7,8,9,13,14,15 与 11 条图注一一对应）。**6 个独立公式在文本层是字形乱码**（数学字体无 ToUnicode 映射），全部改从渲染页面读出并转写 LaTeX，且与散文表述、表格数字**三方交叉验证**（例：KV 公式代入 36 层得 147,456 B = 144 KiB ↔ 正文「144→76 KiB」↔ 表 9 的 144.0 MiB）。对账结果：图 11:11:11（图注 / 嵌图 / 磁盘文件）、表 15 张且每块列数自洽、标题 32:32、参考文献 10 条与正文 `[1]`–`[10]` 引用集合一致、超链接 12:12。数字按块对齐 176 块，9 块不一致且全部可解释为 `15 billion→150 亿`、`5 billion→50 亿` 与数词数字互换（`eight KV heads→8 个`、`factor of two→系数 2`）。
- **原文自身疑点（照原样保留 + 译者注）**：表 12 的 `Qwen3-30B（记录标签）`（Qwen3 无 30B 稠密型号）；图 6 三个比例 58.8% + 37.6% + 3.5% = 99.9%（四舍五入残留）；表 11/12 表头 `beta` 与正文 `β` 混写。
- **未核对项（诚实记录）**：原文本身未测长上下文理解与检索、长度外推、代码生成、工具使用，因此这些能力上的表现本档案无从补充；图片仅做内容目视比对，未做像素级复核；`pdftotext` 对行内数学是按字符原样输出，本篇行内量恰为 ASCII/希腊字母未出现粘连，但未做逐字符穷举。

### 156. 权重空间编辑的增益，有多少能被推理配置找回？——对 Qwen3.5-0.8B 的一项预注册检验

- **原标题**：How Much of a Weight-Space Edit's Gain Does an Inference Configuration Recover? A Preregistered Check on Qwen3.5-0.8B
- **作者**：Theodore O. Cochran（AI for Altruism）
- **日期**：2026-12-03
- **类型**：学术论文（预注册复现 / 评测基线完备性 / 推理循环测量）
- **来源**：arXiv:2612.05890v1 [cs.CL]，7 页；同时以 A4A Technical Report A4A-TR-2026-005 v2 发布
- **译文**：[works/arxiv-2612-05890-translation.md](../works/arxiv-2612-05890-translation.md)
- **原文**：https://arxiv.org/abs/2612.05890
- **核心论点**：
  - **被检验的主张**：MIT CSAIL 的「权重空间编程」报告称，GPT-6 Astra 不经训练就改写了 Qwen3.5-0.8B 的 131,072 个权重（从两层各 64 个输出列中减去一个由这两层写出的方向），把 MATH-500 从 7.9% 提到 48.1%（思考模式，上限 32,768 token），并把增益归因于修复推理循环。
  - **缺口**：该评测没有报告模型的默认模式——非思考模式。而原作者团队的评测代码里其实**定义了**模型卡的非思考基准配置，注释写着「思考在 0.8B 上循环了」。本文作者于 2026-11-06 在 OSF 预注册（AsPredicted 模板、代码与逐文件哈希存档、预实验披露），补跑这一比较。
  - **五个条件的实测**（每条件 2,000 条答案，共 10,000 条）：①未编辑·思考开启 **7.8%**（触限 92.9%，30,908 token/答案）；②已编辑·思考开启 **51.2%**（30.6%，21,671）；③未编辑·思考关闭 **43.4%**（31.4%，3,702）；④已编辑·思考关闭 **45.0%**（31.1%，3,736）；E1 未编辑·思考开启·温度 1.0 **18.9%**（80.8%，29,523）。
  - **四条结论**：(1) **复现成功**——两个思考模式分数都落在原作者 7.9 / 48.1 的 5 分容差内；(2) 未编辑的**非思考**配置自己就补回了缺口的 **82%**（(43.4−7.8)/(51.2−7.8)，自助法 77%–87%）；(3) 已编辑的思考模式仍领先 7.85 分（90% 区间 5.79–9.91；判读 (a)，超出预注册的 5 分边际），代价是 **5.9 倍 token**；(4) 同为非思考模式，编辑的效果只有 **1.60 分**（90% 区间 −0.27–3.47），TOST 判定在 5 分边际内**等效**。
  - **交互效应（事后）**：编辑在思考模式 +43.5 分、在非思考模式 +1.6 分，编辑×配置交互 41.9 分（95% 区间 37.9–45.9）。
  - **循环的直接测量（事后）**：按 Pipis 等人的判据（某个 30-token 序列出现 ≥20 次），未编辑思考模式的**触限**答案有 97.0% 判为循环（1,803/1,858），完成的答案只有 4.9%；而触限答案几乎从不正确（各条件 0.32%–0.97%，即原文所说的 0.3 到 1.0 个百分点）。完成率本身不足以解释差距：已编辑思考模式与未编辑非思考模式的完成率几乎相同（69.3% vs 68.7%），差异在完成答案的准确率（73.7% vs 63.1%）——但两个完成子集未必是同一批题，作者明确标注这只是描述性结果。
  - **探索性条件 E1**：把思考温度提到模型卡推荐的 1.0，只到 18.9%（比 0.6 高 11.2 分），且 80.8% 仍跑满上限——只补回缺口的 26%，仍比已编辑低 32.3 分。作者据此呼应 Pipis 等人「温度是权宜之计，而非整体解法」。
  - **作者自陈的五条边界**：7.85 分**不能**读作编辑自身的贡献（权重、模式、温度、top-p、token 上限同时改变）；只测 MATH-500 一个基准、一个模型、一个已发布编辑；约 31% 的非思考答案触到 8,192 上限，延长上限能否抬分未知；原作者在 GSM8K 与指令遵循上的增益未检验；vLLM 采样非逐位确定，不应期待逐答案一致。
- **为何收录**：填盲区——本文件此前 155 篇中**没有任何**权重空间编辑 / 权重空间编程条目（`weight-space` 零命中），也没有一篇以「预注册复现 + 评测基线完备性」为主体的档案。它与 #152（没有验证器，就别谈循环）、循环 Transformer 综述（2611.35712）、steering 停止向量（`arxiv-2608-28859`）共同构成「推理循环」这条线的**评测侧**：循环怎么被测量、测量在哪种推理配置下成立。更实际的价值是它给「7.9 → 48.1，+40 分」这个标题数字装上了条件——同一份编辑在非思考模式下只值 1.6 分，代价却是 5.9 倍 token。
- **反向理由（一并记录）**：(1) 它**不能**支持「权重编辑普遍无效」：单基准、单模型、单编辑，作者自己列在第 4 节；(2) 主比较混淆了五个因素，收录时若把 7.85 分写成「编辑的真实贡献」，就是把作者的谨慎读反了；(3) 这是外部检验者的立场文，原作者已在文章下回应「关闭思考并不修好权重，它只是通过不启用那个有循环的模式来回避循环」，本文对此表示同意、两者回答不同问题。收录它等于认可「评测基线完备性」属于本仓库主题——这条边界写在这里，后来人才看得见是怎么划的。
- **抓取与档案说明**：arXiv **提供** HTML 版，`/html/2612.05890v1` 经 `baoyu-url-to-markdown`（generic 适配器 + Defuddle，本机无 Chrome 也可用）一次抽取成功，正文 24,119 B；另存 HTML（76,816 B）与 PDF（`%PDF-1.7`，7 页）作旁证。对账结果：标题 10:10（含摘要、1–6 节、致谢、参考文献）、正文 **0 图 0 公式**（HTML 里 2 个 `<img>` 是 arXiv logo 与 data-URI 角标，11 个 `<svg>` 全是站点图标）、3 张表**逐格 0 差异**（2×2 条件表、6×4 结果表、6×5 完成/触限表）、参考文献 9 条、内容超链接 11:11（无缺失无多余）、数字 token 双向差集闭合（源 379 ≡ 稿 379）。日期归一化后的 9 项残余差全部可指认成因：源文件那处畸形嵌套邮箱链接把 `ai4altruism` 写了 2 遍、译注性补全 `400/400` 与 `2×2` 交叉、`five problems → 5 道题` 的数词改写、以及无年份日期（`7 November`）在中文里写成「11 月 7 日」的写法差异。原文数字另做算术复核（每条件 finished+cut=2,000、accuracy=(完成正确+触限正确)/2,000、82% 缺口、5.9× token、触限正确率 0.32%–0.97%）**全部自洽**，无需照原样保留的原文错误。
- **未核对项（诚实记录）**：未在真实 GPU 上重跑任何条件，也未下载校验作者公开的 `wsp-check-outputs-v1.zip`（10,000 条逐答案输出的 SHA-256 清单）；原文引用的原作者博客与 OSF 注册页未逐一打开核对，二者在本文中的内容只能按原文表述记录。

### 157. 衡量模型能力，为前沿发展定速

- **原标题**：Measuring model capabilities for pacing the frontier
- **作者**：Jared Kaplan（Anthropic 联合创始人兼首席科学官）
- **日期**：2026-12-04
- **类型**：官方研究博客（政策技术论证 / 指标设计）
- **来源**：Anthropic Research
- **译文**：[works/anthropic-capabilities-pacing-frontier-translation.md](../works/anthropic-capabilities-pacing-frontier-translation.md)
- **原文**：https://www.anthropic.com/research/measuring-capabilities-pacing-frontier
- **核心论点**：
  - **背景**：回应 OpenAI 首席科学家 Jakub Pachocki 的"共同限值"提案（以预训练损失加其他测量为限值基础，承诺在理解与监控 AI 行为的能力达标前不越线），同时**首次公开 Anthropic 自己的预训练损失曲线**。
  - **三点优势**：单一数字概括广泛能力；多年不失指示性（基准会饱和，损失不会）；损失下降过程中不断涌现新能力，可作预警。补充：损失能在 RL 开始前测，是预测未来模型能力的时点；但"能力的直接安全测量"（少量 RL 或监督微调）也应当参与定速。
  - **劣势 1（只含预训练）**：GPT-4o 与 o1 在 OpenAI 的图上被画成同一个点（损失约 0.904），o3 为 0.902，而 AECI 从 127 → 142.5 → 149；GPT-4.5 损失约 0.876（低于 o3）但 AECI 仅 137。Claude 3.5 / 3.6 / 3.7 Sonnet 预训练损失几乎相同，AECI 却是 130 / 133 / 140。**结论：按损失设的限值会先拦住 GPT-4.5、后拦住 o3**。METR 估计 2026 年初以来 OpenAI 损失下降速度快了"约 4 到 10 倍"，而 ECI 没有对应加速。
  - **劣势 2（可被操纵 / 古德哈特化）**：损失只给能力下界、不给上界（高损失可能是弱模型，也可能是训练中忽视了数据分布或交叉熵目标）。让损失变难看"几乎免费"，因为**损失不是客户或实验室员工真正受益的东西**；三类"理性反应"：训练日程（学习率收尾方式）、目标函数（辅助损失、非交叉熵如文本扩散）、分布偏移（评测数据格式不匹配）。ECI 被操纵代价更高（要么做出更弱的产品、要么虚报而可被审计），但内部模型的虚报更难查，故外部评估者必须能接触内部模型。
  - **劣势 3（只限预训练会推向 RL）**：预训练设上限而 RL 不限 → 大批小而便宜的模型被 RL 狠优化、预训练收益被挪去"更便宜地达标"，限值一松能力就跳变。作者论证预训练可能更安全三条：**经验**（同一 RL 流程下更强的预训练模型往往同样或更对齐）、**目标更简单**（RL 直接决定智能体行为与性格，Anthropic 有数千个环境，奖励错行为很容易）、**追求分数**（RL 优化越狠，越需要确信奖励正确）。反方意见是可监控性：更强的预训练模型可把思考留在思维链之外（OpenAI 发现"不经 CoT 就能做的事"随损失下降而增加；Claude Mythos 5.1 按要求控制思维链的能力更强），但作者认为不抵消前述优势。
  - **建议**：定速需要多指标组合（训练后总体能力、模型能否规避监控、AI 加速 AI 研发的程度与人类在回路的程度）+ 嵌入式评估者 + Dario 的"训练后延迟期"提案；延迟与指标可协同——延迟换来用指标研究模型的时间。
- **为何收录**：填一个真实盲区——本文件此前 156 篇中**没有一篇讨论能力指标本身该怎么选**（"定速 / 指标设计 / 预训练损失"这条线零覆盖）。已有条目问的是"模型有多强"（基准与评测），本篇问的是"用哪个数字代表强，以及这个数字会如何反向塑造研发方向"。同时它带来**一手数据**：4 张图共 **109 个数据点**（两实验室的损失曲线 + ECI/AECI 对照），仓库此前没有 Anthropic 的预训练损失曲线。与 #156（预注册复现 / 评测基线完备性）互补：那篇问"你的测量漏了哪个条件"，本篇问"你的测量会不会改变被测量的东西"。
- **反向理由（一并记录）**：(1) **不含新模型技术**，是政策论证；收录它等于承认"指标设计与定速治理"属于本仓库主题；(2) 立场是 Anthropic 对 OpenAI 提案的回应，含自身利益考量（自家 AECI 指标、自家内部模型作为"最强"证据），引用时须区分"公开的数据"与"作者的解释"；(3) 作者自陈"我们还没有一门可靠的对齐科学，所有迹象都是初步的、间接的"，收录时**不得**把其中的提示性证据写成结论。
- **抓取与档案说明**：`baoyu-url-to-markdown`（generic 适配器 + Defuddle，本机无 Chrome 可用）一次抽取成功，13.3 s / 61,593 B。对账：正文 **41 段 + 19 条列表项 + 7 个标题 + 4 条图注逐条对应**；12 个唯一外链（13 处）双向差集为空（首轮修掉两处硬错——系统卡 PDF 链接一度凭印象补全、`epoch.ai/eci` 漏挂，条数与原文相同但集合不等）；数字 token 双向差集缺 0。**图表是本批主要缺陷**：Defuddle 剥掉内联 SVG 的全部 `class`，而页面靠 `. _3ia3wq_mark / .line / .tick` 上色，于是数据点变 `fill="none"`、系列色变 `currentColor`——照抄会得到"有折线的图、没有点的图"，而"文件存在、字节非零"的自检会全绿。处置：从原始 HTML 重取 6 个图表根节点，把页面 CSS 的 `._3ia3wq_*` 规则与 `--chart-*` 变量（ivory + outlined 主题）解析成自包含 `<style>` 内联，几何与属性一字未改；`qlmanage` 栅格化后目视比对配色、实心 / 斜线 / 空心三类点、网格、误差棒与断轴，并做 viewBox 包络审计（最大文本右缘 889 < 960）。另一处缺陷源自原文而非抓取：图 2、图 3 的模型名标签由浏览器端补齐（服务端只渲染 34 点中的 6 个、35 点中的 7 个），静态档案无法复现——已在图注后加译者注，并按原图 `aria-label` 整理三张附表（34 / 20 / 15 个点），数据取自原文自身元数据，未做推算。图 1 改用官方导出的 PNG（19 个标签齐全）。**图数口径**：原文 4 张编号图，条目内嵌 5 个文件——图 1 用 PNG，图 2 一张，**图 3 在原文是同一 figure 的两个并排面板，故拆为两张连续嵌入**、图注合并为一条，图 4 一张；frontmatter 的 `sourceFigureCount: 4` 记的是原文图数，不是嵌图数。
- **未核对项（诚实记录）**：未逐一打开被引的 OpenAI 博文、METR 分析、Dario 两篇长文核对转述准确性，本篇只能按 Anthropic 的叙述记录；未在浏览器中复现图 2/图 3 的客户端标签布局，故无法确认"标签全部显示时"的图形读数与附表逐点一致（数据本身直接取自点位标签，不依赖布局）。

### 158. NVIDIA NIM 调优为开放模型带来 2 倍吞吐

- **原标题**：How NVIDIA NIM Tuning Delivers 2x Throughput for Open Models
- **作者**：Rajath Narasimha
- **日期**：2026-12-04
- **类型**：厂商技术博客（推理服务工程 / 基准方法学）
- **来源**：NVIDIA Technical Blog
- **译文**：[works/nvidia-nim-tuning-2x-throughput-translation.md](../works/nvidia-nim-tuning-2x-throughput-translation.md)
- **原文**：https://developer.nvidia.com/blog/how-nvidia-nim-tuning-delivers-2x-throughput-for-open-models/
- **核心内容**：
  - **问题**：新开放模型上线要手工调 KV 缓存、批大小、CUDA 图、kernel 与投机解码，每个模型数周；框架升级后还要重验。NVIDIA 的自动化调优**只动运行期配置**，权重、检查点、精度、GPU 类型与数量、上下文长度保持不变。
  - **评测口径（本文最可复用的部分）**：目标为最大化每 GPU 输出 token 吞吐；约束为平均 ITL ≤ 20 ms、平均 TTFT ≤ 10 s；检查点 / 精度 / TP / 上下文固定，只变运行期配置；负载为 AIPerf 的智能体（约 64K 入 / 400 出）与多轮对话（约 8K 入 / 1K 出）；**请求错误率 >1% 的工作点作废**；基线在同一并发下测量；胜出配置复验后才发布。
  - **调优闭环**：AI agent 依历史基准生成可证伪假设（写明机制、预期结果与反驳判据）→ 确定性排序器按置信度 / 可观测性 / 余量 / 相关性 / 预期影响选至多 5 个不冲突项 → patch builder 生成 JSON 补丁 → 专用 GPU 实跑（vLLM 或 SGLang + AIPerf）→ 闸门校验延迟、错误率、帕累托前沿、精度 → 回流下一轮；胜出配置过 NIM 入口与工程评审后成为正式配置档案。
  - **结果**：37 个开放模型、B200 / H200 / GB300 NVL72，**58 个模型–GPU 组合的几何均值 1.39x**；代表模型 Gemma 4 26B A4B IT 2.01x（H200，258 tok/s/GPU 基线）、Llama 3.1 8B Instruct 1.96x（GB300，1027）、Nemotron 3.5 Lightning 30B 1.88x（B200，3035）、GPT-OSS-120B 1.82x（B200 + EAGLE3，1291）。三个小模型（Nemotron 3 Nano、Nemotron 3.5 Content Safety、Mistral Small 4）与默认引擎相差约 3%，**原文一并列出**，说明"接近效率前沿"的模型调不动。
  - **归因**：投机解码（MTP / EAGLE3 / DSpark 草稿）抬高每次解码步的被接受 token 数；FP8 KV 缓存约为 BF16 存储的一半，为大 batch 腾空间；编译器融合与更大 CUDA 图降低每步启动开销；MoE 层用 MXFP8 激活；kernel 按 GPU 与检查点匹配。硬件差异也被明确指出：Mistral Small 4 在 B200 上 1.63x、H200 上无增益；Nemotron 3 Super 在 H200（1.71x）优于 B200（1.47x）。
- **为何收录**：填一个真实盲区——`grep "NVIDIA NIM"` 在现有 works 中**命中 0 条**。仓库已有 6 条提到 GB300 NVL72、3 条提到投机解码，但都是**单点技术**（投机解码协同设计、GPU 选型 TCO、MoE 预训练）；没有一条讲"把调参本身自动化成搜索问题"，也没有 NIM 这类**服务层配置档案**的评测口径。本篇的延迟约束 + 同并发对比 + 错误率闸门 + 复验才发布，是可被后续条目引用的比较框架；58 个组合的几何均值是分布而非挑点。
- **反向理由（一并记录）**：(1) 这是**厂商自家产品**的性能声明，硬件、引擎、基线由 NVIDIA 选定，无法独立复现；(2) 不含新模型或新算法，属工程方法论；(3) **"默认开源引擎"这一基线未给版本与调参程度**——引用时不能写成"vLLM 慢 1.39 倍"，只能说"相对同一模型在默认引擎配置下的实测"。收录它等于承认"推理服务层的自动化调优与基准口径"属于本仓库主题。
- **抓取与档案说明**：`baoyu-url-to-markdown`（generic + Defuddle，未加 `--download-media`）4.5 s / 15,954 B 一次成功。对账：正文 **20 段 + 8 个 h2 + 8 个列表块 + 2 图 2 图注**逐条对应；41 条正文外链（去重）双向差集为空；数字 token 双向差集在修正切分后仅剩 `GB300` 一项，逐处列上下文后两边 8:8 位置一一对应（早前报的"缺 23 / 35 / 42 / 49"全部来自 frontmatter 时间戳，属比较器假警报）。**三处抓取缺陷**：① `AI-Generated Summary` 整块丢失（在 `<details>` 折叠里，原文 9 个 h2 只导出 8 个），已从原始 HTML 恢复并译出，置于正文前并标注"站点生成、非作者正文"；② 封面图未进导出稿（只在 frontmatter 的 `coverImage`），已本地归档为 `cover.jpg`（1999×1124）；③ 正文 `up to 2xthe` 空格塌陷，译作"2 倍"。图片全部验文件头（JPEG `ffd8`、WEBP `RIFF`），并与 alt 文本读数逐项核对（1.8x / 1.8x / 1.9x / 2x）。**图数口径**：`sourceFigureCount: 2` = 原文 2 张编号图，条目内嵌 2 个文件，另有封面单独归档。原文图 1 柱标取一位小数、正文取两位，属原文自身取整，两套写法都保留并在图注加说明，未"修正"。
- **未核对项（诚实记录）**：未独立验证"默认开源引擎"基线的版本与调参程度，故几何均值 1.39x 只能按 NVIDIA 的自述引用；未复现任何一组数字（无 GPU 环境）；图 2 的 8 阶段细节（如"最多 12 条可证伪假设""每次试验 1 个作业"）只存在于图中，正文未重复，译者在图注给出中文对照。

### 159. 面向自适应、可扩展、鲁棒的 LLM 智能体协同：动态自组织网络视角

- **原标题**：Towards Adaptive, Scalable, and Robust Coordination of LLM Agents: A Dynamic Ad-Hoc Networking Perspective
- **作者**：Rui Li, Zeyu Zhang, Xiaohe Bo, Quanyu Dai, Chaozhuo Li, Feng Wen, Xu Chen（中国人民大学高瓴人工智能学院 / 华为 / 北京智源人工智能研究院）
- **日期**：2026-02-08（v1）｜2026-12-03（v3，本次依据版本）
- **类型**：学术论文（多智能体协同 / 通信协议 / 鲁棒性）
- **来源**：arXiv:2602.08009v3 [cs.AI; cs.CL]
- **译文**：[works/arxiv-2602-08009-translation.md](../works/arxiv-2602-08009-translation.md)
- **原文**：https://arxiv.org/abs/2602.08009 · [HTML](https://arxiv.org/html/2602.08009v3)
- **核心内容**：
  - **问题重述**：把「自动多智能体协同」表述为**动态自组织网络**问题——如何在一批可扩展的智能体宿主之间建立自适应且可靠的通信。作者主张现有两条路线各只覆盖设计空间一角：与通信内容无关的拓扑搜索/训练（GPTSwarm、AFlow、G-Designer）在离线验证集上搜出固定连通图，推理时对消息流无感知、成员变动即失效；集中式元控制（AutoAgents、Puppeteer、MAS-Zero）有运行时自适应性，但把可靠性押在单一高权限控制器上，构成单点故障。
  - **底座（分布式发布-订阅）**：每个智能体解耦为订阅者 $f^{\mathtt{S}}$（系统提示即订阅，声明意图）、发布者 $f^{\mathtt{P}}$（跑 LLM 策略产生消息）、代理 $f^{\mathtt{B}}$（语义匹配，是协同函数 $\Phi$ 的去中心化实现）。消息不发给「谁」而发给「谁在等这类内容」，类比内容中心网络（CCN/NDN）取代 IP 路由。
  - **覆盖层 I：响应式订阅**——发布前先用 LLM 改写自身系统提示（$S_i^{(t)}=f^{\mathtt{S}}_i(S_i^{(t-1)},H_i^{(t-1)}\cup\mathcal{M}_i^{(t-1)})$），把泛化角色专门化成贴合当前消息流的意图，效果上等价于在线提示优化。
  - **覆盖层 II：贝叶斯声誉**——每个智能体带本地看门狗：第一手评分 $F_{ij}$、对证言者信任 $T_{ij}$、合并后声誉 $P_{ij}$ 三层 Beta-Bernoulli 后验，折扣更新（$\lambda$）强调近期证据；第二手证言先过**偏差检验**（式 8，正态近似的 z 分数，阈值 $\delta$）再用线性池合并（式 9，折扣 $\omega$）。撮合时按 $\mathbb{E}[P_{ik}]<\tau_{\text{rep}}$ 过滤，信息流被自动引离不可信主机。
  - **主表结果**（$N=5$、$k=5$、$\lambda=0.9$、$\tau_{\text{sim}}=0.5$、$\tau_{\text{rep}}=0.7$）：平均 **90.0%**，比最强基线 G-Designer（88.0）高 2.0、比 Vanilla IO（81.0）高 9.0；分项 MMLU 88.2 / GSM8K 95.4 / SVAMP 92.2 / AQuA 82.6（较 G-Designer +3.2）/ HumanEval 91.5。
  - **鲁棒性（本文最有说服力的一组）**：MMLU 上注入 Liar 人格的「拜占庭」压力测试，2 诚实 3 对抗时仍保 **83.0%**，同设置下最强基线仅 33.3%（即 RAPS 自己去掉声誉层）；5T5A 下 86.3% vs 53.6%；依赖集中式元控制器的 Puppeteer-C 遇单个对抗者（4T1A）即从 84.3% 崩至 **13.7%**——给出了「中心化协同不安全」的量化证据。
  - **消融与规模**：去 RS −2.6（MMLU）、去 BR −1.3、两者都去 −4.5；换 LLM 代理 +1.3（代价是更高延迟）；朴素角色池下 RAPS 只掉 1.3%（91.5→90.2），G-Designer 掉 9.5%。链式结构随跳数累积误差而崩；GPTSwarm/G-Designer 的优化开销在 20 个智能体时超过 2 小时，RAPS 免训练、延迟随 $N$ 基本平稳。
- **为何收录**：落在「多智能体协同架构 / 模型能力边界（鲁棒性）」范围，补的是仓库空缺的那一层。本仓库已有多智能体的**成本/记忆层**（#27 多智能体工作流的 token 与上下文管理、#98 门控记忆路由）与**表示层**（`mostik-latent-comm` 潜在通信），但没有一篇讨论**协同拓扑与通信协议本身**：谁该收到什么、成员动态加入离开、恶意节点如何隔离。RAPS 与 #98 天然互补——#98 决定「保留什么」，本文决定「发给谁」。
- **反向理由（一并记录）**：(1) **主干模型闭源且未具名**（"closed-source commercial LLM"，所有基线同主干），附录 E 称提示模板在「匿名代码仓库」但全文无可解析链接 → 绝对数值不可复算；(2) **对抗面窄**，只替换系统提示为说谎者人格，未测外部内容注入的 prompt injection、合谋型对手（多个对抗者互相担保以通过信任门控）、针对偏差阈值 $\delta$ 的自适应攻击，表 2 应读作「对朴素说谎者有效」；(3) **完整配置不是最优配置**——表 3 中「用 LLM 代理」变体三项均高于「完整 RAPS」（89.5/95.9/93.7 vs 88.2/95.4/91.5），作者以延迟解释，但主表用的是较弱那一档；(4) **MMLU 仅 153 题子集**（附录 D 表 6），而表 1 里与 G-Designer 的 MMLU 差距只有 1.9 点，与抽样波动同量级；(5) 声誉机制的**冷启动窗口**是作者自陈的局限，在案例研究（表 7 第 2 步）里就能看到——代理把消息同时路由给对抗者 $a_{adv}$ 与合法求解器 $a_3$。收录它等于认可「主干未披露、贡献在协议与视角」这一形态属于本仓库主题。
- **抓取与档案说明**：`baoyu-fetch`（Defuddle 引擎，无 Chrome、未开 `--download-media`）抽取 arXiv HTML v3：495,801 B → 93,402 B。导出稿 5 类缺陷均按原页补齐：3 张 SVG 插图未落地（另按 `arxiv.org/html/2602.08009v3/` 前缀下载，`file` 验头 + `qlmanage` 栅格化后逐张目视核对）、10 条公式标号全丢（补 `\tag{1}`–`\tag{10}`，内容与 HTML `alttext` 逐条相同）、2 张裸 `<table>` 与 5 张 pipe 表形态混杂（用 rowspan 感知解析器从 HTML 重建全部 7 张，与 Defuddle 版逐格比对：差异仅为丢失的 `**加粗**` 与 `\-` 转义）、Table 6 的 rowspan 塌陷（AQuA 行首列丢失、`254` 错位到 Metric 列，而每行仍是 5 格故宽度校验会通过）、Algorithm 1 被拍成「每行一段」（从 `ltx_listingline` 重建 42 行并还原缩进）。另修：一处被 LaTeXML `\\` 换行劈开的行内公式、末尾游离的脚注标记 `[^29]` 归位。剔除 LaTeXML 的 60 条 `Cited by:` 反向索引（非论文印刷内容）。修复后对账：标题 45:45、行间公式 10:10、行内数学 337:337、表格 7:7 且列宽两侧一致、插图 5:5（磁盘与引用双向差集为空）、脚注 60:60、引用标记 154:154 逐号双向差集为空、数字 token 双向差集除源码 YAML 时间戳外为空、正文外链 0:0。原文自身 7 处缺陷（式 (6) 的 $R$ 未定义、$s=0/1$ 语义与常见约定相反致 $\mathbb{E}[P]$ 实为「不端率」、式 (9) 的 $\omega$ 与表 4 的 $\omega_{ik}$ 不一致、图 2 图注编号 "(a) (b) (3)"、表 1 中 LLM-Blender 的 HumanEval 缺项、表 3 中 LLM 代理高于完整配置、「匿名代码仓库」无链接）照原样保留并加译者注。
- **未核对项（诚实记录）**：未做人工双语逐句复核（以段落数与标题数对账 + 10 处抽检代替）；表 2/表 3 的数字按原文照录、未独立复算（主干未披露，无法复算）；图 3/图 4 内曲线未逐点核对，只核了图注与正文引用的趋势描述是否一致。

### 160. 线路连通性就是编译量子条件门所需的一切

- **原标题**：Line Connectivity Is All You Need to Compile Quantum Conditionals
- **作者**：John Zhuoyang Ye, Jens Palsberg（加州大学洛杉矶分校 UCLA）
- **日期**：2026-11-13
- **类型**：学术论文（量子编译 / 电路合成 / 资源估计；量子计算支线，非 AI 模型研究）
- **来源**：arXiv:2612.11763v1 [cs.PL; quant-ph]（48 页，正文 7 节 + 附录 A/B/C；PLDI 2027 投稿）
- **译文**：[works/arxiv-2612-11763-translation.md](../works/arxiv-2612-11763-translation.md)
- **原文**：https://arxiv.org/abs/2612.11763 · [HTML](https://arxiv.org/html/2612.11763v1)
- **核心内容**：
  - **问题**：$N$ 比特条件门（多控 X 门）是 Grover、量子行走、qubitization、窗口算术表查找的公共积木。已有两条路线各自残缺：连通性不受限的线性构造（HP24，$124N-214$ 或 $132N-358$ 个 CNOT）有大量非局部 CNOT，映射到稀疏耦合图要插 SWAP（每个 3 CNOT），实测在 heavy-hex 上开销 $2.38\times$、线路上 $2.31\times$；为线路设计的构造（Saeedi–Pedram / dSP22 谱系）靠 SWAP 链挪比特，CNOT 是二次的。
  - **关键放宽（全文的支点）**：要求精确增量会强制确定相位，但目标只需要正确的地址置换。于是允许增量「相差一个相位」（相对相位 Toffoli、受控 Hadamard 都能引入相位），代价是逆运算必须用同一个增量的伴随，末尾用 $P_b(\theta)$ 收尾。
  - **四个块**：$\mathrm{RIPPLE}$（把 $h(L)+b$ 加到高位寄存器）→ $\mathrm{TOGGLE}$（$b\mapsto b\oplus f(L)$）→ $\mathrm{RIPPLE}^{\dagger}$（减掉新的 $h(L)+(b\oplus f(L))$）→ $\mathrm{LOWINC}$（增量低位寄存器并复原 $b$）。高位寄存器的净变化只剩 $b-(b\oplus f(L))$，临时加数 $h(L)$ 自动抵消，非活动分支被允许减小高位寄存器；端点比特在 $\mathrm{TOGGLE}$ 与 $\mathrm{LOWINC}$ 之间存住进位条件，省掉那个需要清零的辅助比特。
  - **交错次序**（等式 3）：$b,L_{a-1},U_0,L_{a-2},U_1,\ldots$——每个低位比特紧邻与它相互作用的高位比特和进位，于是**全部 CNOT 相邻，不需要任何 SWAP 网络**；$L$ 的反向放置让两个算术行波以相反方向复用同一布局。
  - **小宽度库**：奇偶相位电路（$N\leq6$，8/18/41/95 个 CNOT）、整寄存器构造（$N=7..11$，$6N^2-20N+18$）、线性构造（$N\geq12$）。三者取最小，才使 $66(N-1)$ 在 $N\geq4$ 处处成立。
  - **主结果**：至多 $66(N-1)$ 个相邻 CNOT、不使用辅助比特（定理 3.1）；$T_0\leq36(N-1)$、$R\leq4N-1$、估算 T 门复杂度 $O(N\log(N/\varepsilon))$（第 4 节）。若有一个干净的辅助比特，$n$ 个控制比特只需 $10n-12$ 个相邻 CNOT（定理 C.1，合取梯形 + 一个精确 Toffoli + 梯形之逆）。
  - **评测数字**：$N=33$ 时我们的单条件门 1,998 个 CNOT vs 最好基线 3,346（连通性不受限）；受限布局几何平均缩减方格 $2.07\times$、heavy-hex $2.72\times$、线路 $2.64\times$；与手工放置在线路上的最强二次方案比几何平均 $1.8\times$、$N=33$ 处 $3.0\times$。$\varepsilon=10^{-6}$ 下估算 T 计数 $N=33$：我们 11,248、Vale 27,313、Cirq 34,541、HP24 39,382、dSP22 364,733。四台 IBM 器件上 5 比特 Grover 保真度 $0.45$ vs HP24 $0.09$、qubitization $0.74$ vs $0.56$、表查找 $0.51$ vs $0.30$。
  - **验证**：Lean 4 + Mathlib 形式化定理 3.1、等式 (5) 的界、$T_0/R$ 上界与定理 C.1，并覆盖全部四条基线；另有独立模拟器把 $N\leq11$ 的电路当完整矩阵检验、$12\leq N\leq22$ 在随机状态向量上检验。
- **为何收录**：落在「量子计算支线」这一仓库既有定位（#130 NAQsim、#132 用 Claude 设计量子电路），补的是**条件门这一基本积木的编译代价与连通性约束**这一层空缺——#132 讲「用 LLM 设计电路」，本篇讲「电路本身的最优结构 + 可形式化的资源上界」，互补而不重复。它是完整论文而非报道：构造、三个引理的分解证明、门级 CNOT 计数、形式化、四布局四基线评测、硬件实测齐全，工件可复现，且给出可引用的对照数字（$66(N-1)$、$10n-12$、$T_0\leq36(N-1)$）。
- **反向理由（一并记录）**：(1) **不是 AI 大模型研究**，收录等于确认「量子编译的资源估计」属于本仓库主题，这条边界要写清；(2) **前置门槛高**：不熟悉 HP24 的相位–增量结构，就理解不了为什么能省一半，只能读结论；(3) **$66$ 很可能被刷新**：与理论下界 $N-1$ 差两个数量级，作者自陈系数优化仍是 open problem，入库价值在方法与形式化框架而非系数；(4) **硬件证据强度有限**：每配置每器件只跑一次，且 7–9 比特处输给两个基线（作者归因于空闲比特去相位，而器件噪声模型预测的顺序相反）；(5) **对「最大条件门就是 Toffoli」的程序无收益**（QASMBench 14 个程序几何平均反多 6% CNOT）。
- **抓取与档案说明**：`baoyu-fetch`（Defuddle 引擎，无 Chrome、未开 `--download-media`）抓 abs 页与 arXiv HTML v1（1.76 MB），PDF 911 KB 对照；Defuddle 初稿 812 KB。6 类导出缺陷均按原页补齐：24 张图全丢、2 张表塌成裸 HTML（含 `colspan` 跨列）、18 条公式编号丢失、9 处 `align` 被拆成两个 `$$` 块（另有 10 处超长公式折行）、24 处渲染器图像描述黏在作者图注尾部、3 处证明标题补偿引理号。**插图不用 SVG**：这些 TikZ 图的标签全在 `<foreignObject>` 的 MathML 里，脱离论文页面 CSS 渲染会「骨架完整、标签全无」而自检全绿，故改由 PDF 400 dpi 裁切（18 张自动 + 6 张显式覆盖），逐张目视核对面板标号。详见 `translate/20261210-arxiv-2612-11763/00-fetch-log.md`。
- **未核对项（诚实记录）**：表格按 colspan 展开重建后与 PDF 第 3、34 页排版文本逐格比对，但未逐格复算其中的数值；硬件保真度数字按原文照录、未独立复算；图 22 的精度扫描曲线只核了图注与正文趋势描述一致，未逐点核对。

### 161. 扩展循环语言模型：深度上的正则化与效率

- **原标题**：Scaling Looped Language Models: Regularization and Efficiency in Depth
- **作者**：Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo（小米 LLM-Core；上海交通大学 LUMIA Lab）
- **日期**：2026-12-08
- **类型**：学术论文（循环语言模型 / 混合专家 / 参数共享 / 智能体微调；厂商单模型族实证）
- **来源**：arXiv:2612.13385v1 [cs.CL]（18 页；正文 7 节 + 附录 A–E；10 图 3 表 44 条文献）
- **译文**：[works/arxiv-2612-13385-translation.md](../works/arxiv-2612-13385-translation.md)
- **原文**：https://arxiv.org/abs/2612.13385 · [HTML](https://arxiv.org/html/2612.13385v1)
- **核心内容**：
  - **规模与设置**：在 700B 参数的 MoE（HySparse2 架构，每 token 约 24B 激活，47 层）上做第一次受控的循环研究：把自解码器第 2–23 层执行两遍，每 token 69 层而非 47 层；五个对比模型（无循环 / 三种循环 / 深度升级）在同一份 158 个来源的智能体轨迹上做 SFT，共 87B token，并在 12 层小模型上做继续预训练与从头训练两次更重训练。
  - **重复什么**：整块循环（模型循环）vs 逐层就地重复（层循环），同权重、同算力、只差执行顺序——模型循环在全部六个检查点领先（67B 处验证损失 −0.053 vs −0.027，DeepSWE 38.9% vs 22.7%）。
  - **共享什么**：只绑专家的循环（MiMiMo，+0.74% 参数）在三项指标上同时最好——验证损失 0.571（深度升级 0.573、模型循环 0.582、无循环 0.643），留出损失 1.699，且在三个智能体基准上与 +38% 参数的深度升级持平（44.0 对 45.1、44.3 对 44.8、49.7 对 47.2）。
  - **自正则化**：在最多被见过八次的轨迹上，训练损失高 0.014 而验证损失低 0.072（11%），增益随重复次数增大（八次来源 0.036→0.105，一次来源 0.023→0.030）；同深度但不共享权重的 18 层模型训练损失 0.729（循环 0.851）却在重复数据来源上验证损失高 0.106 —— 正则化来自共享而非深度。
  - **机制线索**：升级模型两份专家副本在 SFT 后只差 5.2%（此时泛化接近循环）、继续预训练后差 79%（此时落到无循环模型之上），过拟合程度与两遍权重的绑定强度同步。
  - **token 效率**：通过率 +8.5~20.9 个百分点，每次轨迹生成 token 少 11%~36%（DeepSWE 83K 对 122K），每次轨迹的模型请求数少约三分之一（123 对 185）；在两模型都能解出的任务上 token 少 14%~38%。
- **为何收录**：仓库已有完整的循环 Transformer 支线（#19 超循环 Transformer、Loop Scaling、Loo-P、Looped Transformers as Programmable Computers、综述 #2611.35712 对应条目），但那批工作回答的是"100M–7B 规模上循环是否有效、如何缩放"；本篇补的是缺的那一层——**700B 工业规模、在智能体微调这个真实训练目标下循环还成不成立**，且第一次把"两遍之间共享什么"作为主变量给出答案（只绑专家）。它同时给出可直接复用的工程判据（参数增量、损失差、轨迹 token 与请求数节省），与既有五条构成"综述 → 架构 → 缩放律 → 700B 实证"的链条。
- **反向理由（一并记录）**：(1) **单模型族内部实证**——底座是小米自家 HySparse2，数据是 158 个内部来源的轨迹，三个基准有一个是内部基准，upcycling 与 18 层模型两个对照都在同族架构内构造，外部无法独立复现；"只绑专家"在别的 MoE 架构上是否成立，原文没有验证。收录等于认可"厂商自评的单模型族实证"属于本仓库追踪范围。(2) **正文极简（6,104 词）**，作者几乎每句一个数字、几乎不解释，多数结论要对着附录 E 的三张全量表才能复核，读懂成本高于篇幅给人的印象。

### 162. MFlashKV：面向高性能稀疏注意力服务的大模型与存储基础设施协同设计

- **原标题**：MFlashKV: LLM Model and Storage Infrastructure Co-Design for High-Performance Sparse Attention Serving
- **作者**：Weiqi Xu、Weiwei Chen、Xunhao Lai、Linxuan Li、Jize Guo、Simin Xiong、Yusen Zhang、Jiaqi Zhuang、Jie Zhang、Shengwen Liang、Junbin Ruan、Yanxi Wu、Xiaolong Li、Vito Zhang、Haichao Zhu、Xinjie Zhang、Mengge Liu、Xingyu Huang、Junjie Yan（MiniMax；北京大学；中国科学院大学）
- **日期**：2026-12-06
- **类型**：学术论文（模型–存储协同设计 / 稀疏注意力服务 / KV 分层卸载 / GPU 直驱 I/O；生产级部署）
- **来源**：arXiv:2612.09588v1 [cs.DC]（35 页；正文 11 节、无附录；18 图 6 表 4 个编号公式 52 条文献）
- **译文**：[works/arxiv-2612-09588-translation.md](../works/arxiv-2612-09588-translation.md)
- **原文**：https://arxiv.org/abs/2612.09588 · [HTML](https://arxiv.org/html/2612.09588v1)
- **核心内容**：
  - **问题**：多轮智能体在单会话里累积数十万 token，而相关块随轮次与解码步迁移，完整 KV 历史必须始终保留。主机 DRAM 层已不可持续——中位会话占用 5.48 GB，按利特尔法则一个两节点服务单元承载 1,700–4,000 个会话需 9.4–21.9 TB，是其 4 TB DRAM 的 2.4–5.5×。
  - **三条实测观察**（生产平台：3T 级 MiniMax-M4 68 层，跨四节点 32 块 NVMe over RoCEv2）：① 分离式 SSD 使 4 KiB 读中位延迟从本地 32.3 µs 翻倍到 65.6 µs；16 块串行取要 802.1 µs，而 64 块批量只要 137.0 µs——每块从 50.1 µs 摊到 2.1 µs；单取 256 B 条目仍传整页，浪费 93.8% 字节。② 索引器占每层解码时间的 16%（批 2）→ 56%（批 64）→ 63%（批 128），16K 追加预填充从 17%（64K）升到 66%（1M）；卸载主 KV 之后，索引键仍占每请求 HBM KV 的 53%–95%（1M 上下文 4.78 GiB）。③ 免训练前瞻在典型层漏掉 12.4%/16.0%/18.0% 的块（1-A/2-M/2-A），最差层漏 47–54%；直接消费早期选择使 RULER-32K MK 从 81.8% 掉到 74.8%/70.2%/70.0%。
  - **时间预算（全文骨架）**：两层前瞻让第 ℓ 层的读集合在第 ℓ-2 层 pre-MoE 状态就绪时就已知，于是窗口 $A_{\ell}=T^{\mathrm{MoE}}_{\ell-2}+T^{\mathrm{layer}}_{\ell-1}$，充分分窗为 $T^{\mathrm{sel}}_{\ell}\le T^{\mathrm{MoE}}_{\ell-2}$、$T^{\mathrm{fetch}}_{\ell}\le T^{\mathrm{layer}}_{\ell-1}$——把「藏得下」变成可验证的不等式。
  - **三个设计**：① 两层前瞻索引器（停止梯度 + 只在训练期的 KL 蒸馏，把多头打分分布对齐主分支的组平均注意力分布），注意力直接消费 Top-$k$，不再二次索引、不再有纠正读；② Softmax Pool（每 4 个相邻索引键用一个逐层可学习探针做局部点积 softmax 加权）+ FP4 键，16 token 块的索引存储从 4,096 B 降到 288 B（14.2×），索引常驻 HBM；③ 页对齐共享 KV（共享 KV 的 MQA：128 查询头共享每 token 一个 256 维向量，RoPE 施加于键的前 64 维，余下 192 维直接复用为值）+ 每 GPU 一个跨层跨请求的精确 LRU 池（用预填充最后 $\min(L_{\mathrm{ext}},512)$ 个 token 的选择预热）+ GPU 直驱 RDMA–NVMe 引擎（单边 RDMA 写远端 SQ 与门铃、issue/finish 拆分、两端无 CPU 中转且无驻留轮询）。
  - **消融关键数**：无前瞻时同一步在 64K/8K 缓存下耗时 $1.30\times$/$1.59\times$，Janus 为 $1.37\times$/$1.64\times$；$4\times$ 压缩的两种实现分野极大——AvgPool 使 MK 81.8%→28.2%，Softmax Pool 只到 53.2%，两者叠加 32.8%，需分阶段继续训练恢复（RULER-512K 70.2%→78.2%，约 420 B token 内）。
  - **端到端**：768 会话（KV 仍装进 HBM）达 All-HBM 吞吐的 99.3%，读停顿 1.7%（同盘上的 Janus 为 23.4%，吞吐只有它的 1/1.71）；1,152 会话 47.6K token/s、中位 TPOT 17.1 ms、读停顿 0.8%；1,920 会话 53.8K token/s、70.0 req/s（Janus 42.9）；中位 TPOT 25 ms 目标下为 DRAM/HiCache/All-HBM 最高合格吞吐的 1.25–1.39×，对 Janus 为 1.5–1.8× 吞吐、中位 TPOT 低 48–52%。
  - **SFT 后质量**：AIME 88.52（Baseline 87.39）、MMMU-Pro 73.37（73.86）、DeepSWE 43.48（40.22，+3.26 个百分点）——长上下文智能体任务上反而最好。
- **为何收录**：仓库此前的 161 篇里，稀疏注意力多在模型侧（NSA/CSA 一类）、KV 分层多在 DRAM 侧（HiSparse/HiCache 一类）、GPU 直驱 I/O 多在本地盘侧（BaM 一类）；本篇是把三者接到**同一条关键路径预算**上的第一篇，因此是这条支线的交叉节点而非重复项。更关键的是它给出的是一条可迁移的方法论：把「选择时机」从系统侧问题改造成模型侧的可训练对象，用两层前瞻训练出「早期选择即最终选择」，从而同时消灭预测不准与纠正读这两个此前必须二选一的代价。动机是实测出来的（三条观察都有平台数字），设计闭合（预算式每一项都有对应设计），结果在大规模回放上验证（429 条 DeepSWE 会话 / 51,225 请求、1,533 条轨迹统计、522 万次 I/O 调用零错误）。
- **反向理由（一并记录）**：(1) 模型侧依赖 MiniMax-M4 内部检查点、自研适配流程与 DeepSWE 私有轨迹，外部无法逐位复现；模型质量表只有单模型、单代际。收录等于确认「生产系统论文 + 部分不可复现数据」属于本仓库追踪范围，与 #19–27 那批系统论文口径一致。(2) 最早被卸载的层（第 2–5 层）没有完整窗口，小批下仍有轻微读停顿，作者自陈并由 §8.2 的批大小扫描佐证，所以「完全隐藏」只在较大批下成立。(3) §8.5 的并发测试只证明准入后服务延迟稳定（1→32 GPU 时 P50 仅 +6.6%），**不**证明线性持续吞吐或模型截止时间保证——作者在段末明确写出这一点。
- **抓取与档案说明**：主工具抓 GitHub blob 上的 PDF 直链失败——`baoyu-fetch` 返回的 1,257 B 产物只是文件查看器外壳（Loading / 2.07 MB / 提交记录），无正文；经用户授权改用替换源 arXiv:2612.09588v1。以 arXiv HTML（520 KB，LaTeXML）+ 用户提供的 35 页 PDF 双源对账：34 个图形对象（33 个自包含 SVG + 1 个 PNG）全部下载并逐张栅格化目视核对（坐标轴、图例、面板标号、图内数字），再直接使用矢量原件；6 张表按 `colspan`/`rowspan` 展开重建（Table 4 的三条分组行与跨五列的 RULER-32K 表头以分组行 + 表下注记保留，Table 5 被塌陷的首列按 carry 填回）；4 个编号公式按 HTML annotation 逐字重建并补 `\tag{1}`–`\tag{4}`；补回 Defuddle 丢失的 `## References` 标题并剥除 52 处 `Cited by:` 反向索引。详见 `translate/20261211-mflashkv/00-fetch-log.md`。
- **未核对项（诚实记录）**：Table 4/5/6 与正文数字按原文照录、未独立复算（数字 token 双向差集已自动核对为空）；未复现其检查点适配与私有轨迹回放；原文 §8.5 的 `5.22 million` 记作「522 万次」，是译稿唯一的数值表示转换。

### 163. MiniMax-M4：在算力约束下扩展模型智能

- **原标题**：MiniMax-M4: Scaling Model Intelligence Under Compute Constraints
- **作者**：MiniMax（贡献者名单见原文附录 A，按字母序排列）
- **日期**：2026-12-07
- **类型**：技术报告（开放权重模型发布；架构 / 训练与推理基础设施 / 预训练 / 中训练 / 后训练 / 评测与真实任务）
- **来源**：arXiv:2612.11484v1 [cs.CL]（正文 7 节 + 摘要 + 附录 A–C；31 图 3 表 37 个编号公式 149 条文献）
- **译文**：[works/arxiv-2612-11484-translation.md](../works/arxiv-2612-11484-translation.md)
- **原文**：https://arxiv.org/abs/2612.11484 · [HTML](https://arxiv.org/html/2612.11484v1)
- **核心内容**：
  - **规模与架构**：原生多模态 MoE，2.74T 总参数、66B 激活参数、100 万 token 上下文。MiniMax Sparse Attention 2（MSA2）把三件事装进同一套注意力：共享 KV 的 MQA（128 查询头共享每 token 一个向量）、块稀疏选择（只算少数选中的 KV 块）、压缩多头索引器（把打分成本压到可忽略）。
  - **硬件口径与推理栈**：华为 Ascend 950DT 在 HBM 容量/带宽为 GB300 的 $0.50\times$、FP4 峰值算力仅为其 $0.13\times$ 的条件下，100 tps/用户时达到 1,589 tps/芯片，与 GB300 同类产品持平并超过全部 GB200 基线；MFlashKV 把 KV 缓存直接卸载到 SSD，绕过 HBM 容量墙。
  - **Muon 与优化器细节**：动量 $\beta$ 从 $0.95$ 降到 $0.80$ 显著收窄 MOPD 期间的专家–学生对数概率差（再降到 $0.50$ 无额外收益）；深层更新的动量矩阵含很小的归一化奇异值，普通迭代带不到 1 附近 → 改用 10 步牛顿–舒尔茨调度放大（系数见附录 C 的 Table 3）。
  - **后训练骨架（全文重心，占一半以上篇幅）**：MSynth 自动合成 RL 任务 → Mill 收窄「任务难度–验证器能力」差距（压假阳性/假阴性）→ 28 个领域专用 RL 专家（CISPO，FP4 训练）→ 多教师同策略蒸馏（MOPD）收拢为单一模型。工程侧：Expert Switch 让 P90/P99 离策略陈旧度分别降 $37\%$ 与 $68\%$，预测式 rollout 调度把有效 rollout 吞吐提高 $51\%$ 与 $13\%$，P/D 原地热切换 $5$–$10\,\mathrm{s}$。
  - **评测**：5 个能力域 30 个基准，开放权重比较中 27/30 取最高分；真实仓库审计在 556 个已核实漏洞上 Pass@1 > 48.2%（$F_2$ 52.4%）、Pass@3 > 70.9%；金融交付物用 158 次模型调用产出 1,078 行、3,846 个活公式的三表 LBO 模型（独立重算零错误）。
  - **真实任务**：3D 建模 / 游戏 / Code2Video 复合任务（滑雪模拟器的导出高程与 IGN 源网格在 2,002 点上中位差 0.30 m）、自动化密码分析、以及与中国科学院计算所合作的 ASAP7 7 nm 数字加速器（100 MHz 时序收敛、4,920 万测试向量逐位一致、单层 32K 上下文 136 $\mu$s）。
- **为何收录**：不是产品发布稿——四条主线（架构 / 基础设施 / 后训练 / 评测）互相咬合，且每条都给到可核查的机制与带单位的数字：MSA2 的分块与索引器、MOPD 中 $\beta$ 的失效模式、CISPO 在 FP4 下 $\varepsilon$ 的作用、MSynth 的验证器–任务差距收敛回路、Tree-MSA 的前缀共享打包。明确以「算力受限 + 异构国产加速器」为前提做模型–系统–硬件协同设计，并给出与 GB300 的同口径对比，是中文社区稀缺的一手口径。算法层给公式与超参、系统层给架构与指标，对工程读者可复用。
- **反向理由（一并记录）**：(1) **基准成绩为厂商自评**，且混用内部基准（Code++）与 AutoEval/人类投票（Code Arena、DesignArena），跨模型可比性有限；(2) **部分结论只有单次运行或私有数据室**（Finance-Last-Exam、仓库审计基准的工作区），外部无法复核；(3) **密码分析一节使用内部安全检查点**而非公开发布版本（原文脚注 4 已声明），当成公开模型成绩会失真。收录等于认可「厂商自评口径的技术报告」属于本仓库主题范围，与 #1 Kimi K3 等条目口径一致。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown`（Defuddle 引擎）一次成功，未使用 fallback；PDF（18.2 MB）作独立对账基准。Defuddle 缺陷逐类补齐：26 个 SVG 图全丢、Table 2 吐成裸 HTML（288 个 `<td>`，按网格展开后**逐格对 PDF 文本层核过，28 行 × 8 列 0 处不符**）、5 处公式被切碎、3 条脚注正文丢失、图注内行内数学与引文崩溃 3 处（图 14/15/31）。全部改动由可复跑的 `tools/build_source.js` 完成（修复不命中即 `exit 1`），逐条记录见 `translate/20261211-arxiv-2612-11484/00-fetch-log.md`。
- **原文自身的两处事实（照原样保留 + 译者注）**：Table 3 第 4–7 步的三组系数完全相同（PDF 文本层同样如此）；§6.4.2 的「第 9 节」交叉引用错指（超链接实指图 9 / §3.2.3）。
- **未核对项（诚实记录）**：Table 2 已逐格对 PDF 文本层核过但**未独立复算数值**；31 张插图只栅格化目视 3 张（图 1/3/6），其余 28 张仅验文件形态与图注文本一致性；§6 中 ±1 的数字计数差已归因到译稿自加的章节交叉引用，未逐条出清单；密码分析与金融交付物的成绩无法外部复核。

### 164. 自主研究与发现的科学（第一部分）

- **原标题**：On the science of autonomous research and discovery I
- **作者**：Tianze Jiang, Dayal Kalra, Dhruva Karkada, Ethan Lake, Noam Levi, Boris Shigida, Sanae Lotfi, Andrey Gromov（Meta Superintelligence Labs）
- **日期**：2026-12-09
- **类型**：学术论文（自主研究系统评测方法论 / 统计物理式理论模型 + 七任务实证）
- **来源**：arXiv:2612.15488v1 [cs.AI]（交叉 cond-mat.dis-nn / cs.LG / cs.MA；124 页；正文 5 节 + 附录 A–G；69 图 6 表 57 个编号公式 125 条文献）
- **译文**：[works/arxiv-2612-15488-translation.md](../works/arxiv-2612-15488-translation.md)
- **原文**：https://arxiv.org/abs/2612.15488 · [HTML](https://arxiv.org/html/2612.15488v1)
- **核心内容**：
  - **框架（三分解）**：把多智能体自主研究系统（MARS）的表现拆成三个可分别度量的量——持续学习、想法多样性、多智能体加速——并各给一个可测定义，使「某个 harness 好不好」变成可分解、可 A/B 的问题。
  - **合成理论**：任务写成 NK 随机场（$N$ 位、每个局部项依赖 $K+1$ 位）+ Metropolis 采样器。于是持续学习成为吸附/玻璃态问题（$ heta=T/delta R$、$Rproptosqrt{log C}$），多智能体加速成为首达时间的极值统计（Weibull 加底模型，算力效率 $C_1/C_nsim n^{alpha}$）。给出两个独立长度尺度：关联长度 $ell$ 与状态间距 $langle d
angle$，其比 $n_ell=langle d
angle/ell$ 对应 NK 的 $(K+1)/2$。
  - **多样性度量**：两个互补距离——语义距离（描述嵌入余弦，模糊度 $d_{
m fuzz}$ ≈ 分辨率极限）与行为距离（$16{,}000$ 个探针状态上的判决差异）——用来聚类「想法族」并量化多样性坍缩；用禁止主导族的提示词（Avoid Wanda / 禁模拟退火 / Ban (cin/cout)）把分布摊开。
  - **七任务实证**：装箱、圆填充、DINOv3 剪枝、矩阵乘法、函数极小化、蛋白质设计、AHC010 环线、Codeforces 难题，每个都给程序空间 / 景观 / 采样器的完整定义，两个 harness（无记忆 IID 与 Metropolis）与多模型 × 多推理努力 × 多温度对照，并公开全部提示词逐字文本。
  - **关键结论**：持续学习先增长、饱和、再转为极值型（成长改由产生新想法驱动）；低温 Metropolis 在多数任务胜 IID 采样，但算力效率对温度不敏感、对 harness 敏感；调好的单智能体几乎总比多智能体团队更省算力，并行加速的计算成本取决于通信模式（NK 模型里着色 / 投机 / 乐观翻转给出的加速-成本曲线）。
  - **失败案例（附录 E）**：Muse Spark 1.3 在圆填充上无论温度多高都爬不动（算力效率 < 1），逐条排除非法提议率、温度、步长大小、提示词措辞，指出与「程序每步膨胀约 1 KiB + 过度锚定父代」相关，并明确未找到单一原因。
- **为何收录**：仓库已有大量「模型 / 架构 / 基础设施」条目，缺的是「怎么给 agent 系统的产出定价」这一层——本文提供的正是可操作定义：三个量的度量、两个距离的构造、算力效率的幂律与 Weibull 参数，以及带 5 维对照的真实验（69 图、43 个逐字提示词、3 段完整程序）。它同时是罕见的**公开反例集**：低温不总是更好、多样性不总带来更高奖励、多智能体不总省算力——每条都有图与数字。对做 harness 工程与 agent 评测的读者可直接复用。
- **反向理由（一并记录）**：(1) 定量结论依赖厂商未发布模型（Muse Spark 1.3 / GPT-6 Luna / Claude Opus 5.5）与作者自建任务集（public-lite 5 用例、固定隐藏输入），外部只能复用框架、无法复核数字；(2)「NK + Metropolis」是把 agent 行为映射成随机场的**建模选择**而非定理，正文以类比工具的方式使用它；(3) 自述为系列第一部分，多智能体通信（附录 F）只给「初步示例」，标度结论是初步的。收录它，等于认可「用统计物理语言给 agent 系统做定量刻画」属本仓库主题范围。
- **抓取与档案说明**：arXiv HTML（1.62 MB，LaTeXML）+ 124 页 PDF 双源；PDF 文本层作独立对账基准。修掉两类**载体自身**缺陷：① arXiv HTML 里第一个 `ltx_verbatim` 的 `</code>` 缺失，导致从 §2.3.1 到附录 G 全被嵌进一个 code 元素（按标准 HTML 错误恢复规则处理，非硬编码）；② LaTeXML 字形替换伪影 `synthetic˙inputs`（应 `_`）与 `name -¿ cloned`（应 `->`），PDF 双证后修。保持中文摘要 / 提示词 / 代码原样，在正确位置重建全部 43 个提示词框、57 个编号公式与 125 条文献。
- **未核对项（诚实记录）**：43 个提示词框正文、3 段程序、全部数式未译（保留英文原文）；「正文零增写」无机器闸门，只做了中英句数比（1.062，无单行超 1.35）与逐行数字多重集双向差集，未做全文逐句人工复核；两处原文数字 → 中文写法转换（650M → 6.5 亿、英文数词 one/two → 1/2）；表 5/6 数值照录未独立复算。

### 165. HINT：降低分离式量子存储层次中的存储开销

- **原标题**：HINT: Reducing Memory Overheads in a Disaggregated Quantum Memory Hierarchy
- **作者**：Suhas Vittal、Moinuddin Qureshi（佐治亚理工学院计算机学院）
- **日期**：2026-12-07
- **类型**：学术论文（量子计算机体系结构 / 编译与访存调度）
- **来源**：arXiv:2612.12161v1（quant-ph; cs.AR）
- **译文**：[works/arxiv-2612-12161-translation.md](../works/arxiv-2612-12161-translation.md)
- **原文**：https://arxiv.org/abs/2612.12161
- **核心创新**：
  - **诊断**：分离式 FTQC（超导算 + 中性原子存 + 微波—光转导）的首要瓶颈不是转导速率（峰值物理 EPR 分发 652.4Hz 即够，533Hz 已饱和），而是**存储访问延迟**——存储子系统比计算子系统慢 $1000\times$，一次加载要等数万计算周期；EIF 贪心调度下 95.4% 的周期卡在孤立的存储停顿上，整体减速 $13.4\times$。
  - **两个正交度量**：计算密度 CI（计算量 / 访存量）与存储级并行 MLP（并发访存数）。给出实测：EIF 的 CI=128.1、MLP=3.7；把前瞻加到 256 层的 EIF-LA 只把 CI 提到 582.9，MLP 仍 3.6，减速仍有 $4.3\times$——说明单看任一项都不够。
  - **MCI 度量（式 3）**：给**一对**不相交节点打分，分母取 $\max(M(x),M(y))$ 而非求和，把"并行访存不叠加延迟"写进打分函数。这是 HINT 能在量子化学负载上赢过 CI 更高的 EIF-LA（CI 1074.4 vs 1203.1、MLP 7.4 vs 1.0）的原因。
  - **CST 三阶段**：扫描 256 层指令构建计算集合树（单量子比特指令把 $C$ 加一；多量子比特指令造父节点，$|Q(y)|$ 超容量则冻结）→ 合并 $Q$ 不相交的节点 → 在 CI 最高的单节点与 MCI 最高的节点对之间取高者，再按"与决策集交互最少"选牺牲者逐出。复杂度 $O(NL+N^{2}\lg K)$。
  - **结果**：减速 $13.4\times\to1.8\times$（弥合 93.7%）；CI $+7.4\times$、MLP $+2.2\times$；应用保真度 0.871→0.982（理想 0.989，最差 chromium 0.959）；8–64Q 容量扫参与 1–8 倍纠缠蒸馏预算扫参全面占优；编译延迟 91.0s（EIF 66.4s、EIF-LA 221.1s）。
- **技术价值**：A 级（把"访存调度"确认为分离式量子存储的主要瓶颈，并给出可迁移的度量与搜索方法；论文的 $1.8\times$ 是结果，方法论才是资产）
- **为何收录**：落在仓库既有的量子计算支线（#68 量子光学神经网络、#130 NAQsim 全栈仿真、#132 用 Claude 设计量子电路、#160 量子条件门编译）。#130 是体系结构**仿真框架**但不含存储层次，#160 是**门级编译**的资源估计但不涉存储，本篇补的正是"体系结构的存储侧"，与两者相邻而不重复。对做 AI 系统的人，其"贪心调度在万周期延迟下崩坏""计算密度与并行度正交"两条结论可直接类比到经典/加速器体系结构。
- **反向理由（一并记录）**：(1) **不是 AI 大模型研究**，收录靠的是既有量子支线先例，若该支线受质疑，本篇与 #68/#130/#132/#160 一起受质疑；(2) **全篇是仿真**，无硬件原型，$1.8\times$ 依赖 BB 码 $[[576,12,24]]$ 由同族小码外推、以及 $\varepsilon_{S}\approx100\varepsilon_{m}$、$\varepsilon_{A}\approx10\varepsilon_{m}$ 这些假定；(3) **对负载敏感**：附录 A 的存储密集型负载（Gidney 2025 RSA-2048、qubitization）上 HINT 仍有 $3.5\times$ 减速，"弥合 93.7%"只在正文 5 个基准上成立。收录它，等于认可"量子体系结构与编译器方法"属本仓库主题范围。
- **抓取与档案说明**：arXiv LaTeXML HTML（434 KB）+ 16 页 PDF 双源。**弃用 Defuddle 导出稿**：该稿在本页丢 14 张图、2 条正文脚注与 `## References` 标题，改由 `tools/build_source.js` 从 HTML 确定性重建（`translate/20261211-arxiv-2612-12161/00-fetch-log.md` 有逐类对账）。修掉一处**实质错误**：LaTeXML 的引用锚点 `#bib.bib50` 里 50 是 bib key 不是序号，第一版把它当序号写进 `[^50]`，导致表 II 的 1.2µs 指向错误文献（条数与格式全对、内容全错）；建立 `key → 显示序号` 映射后，与 PDF 的文献编号逐条一致。14 张图都是自包含 SVG（文件头 `<svg xmlns=`，`xlink:href="#id"` 全部可在本文件 `<defs>` 找到），标签用字形路径绘制（`<text>` 与 `<foreignObject>` 计数均为 0），已本地嵌入 `works/imgs/arxiv-2612-12161/`。
- **未核对项（诚实记录）**：14 张图只有 4 张（图 1、7、10、13）**栅格化目视**核对，其余 10 张只核文件形态与 id 引用完整性；6 张表与 PDF 文本层逐格比对过，但未逐格复算表内派生值（如 Table V 的"弥合差距比例"）；"正文零增写"无机器闸门，靠段落 1:1、数字/引用/行内数学三重差集与 26 段低句数比人工回看守住。

### 166. Nemotron-Cascade：以级联强化学习扩展通用推理模型

- **原标题**：Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models
- **作者**：Boxin Wang、Chankyu Lee、Nayeon Lee、Sheng-Chieh Lin、Wenliang Dai、Yang Chen、Yangyi Chen、Zhuolin Yang、Zihan Liu、Mohammad Shoeybi、Bryan Catanzaro、Wei Ping（NVIDIA Nemo 团队）
- **日期**：2025-12-15（v1）；2026-03-27（v2，本译文所据版本）
- **类型**：技术报告（后训练 / 强化学习配方 / 统一推理模型）
- **来源**：arXiv:2512.13607v2（cs.CL，60 页）
- **译文**：[works/nemotron-cascade-translation.md](../works/nemotron-cascade-translation.md)
- **原文**：https://arxiv.org/abs/2512.13607
- **核心创新**：
  - **Cascade RL（按领域串行 RL）**：不把不同领域的异构提示混进一个阶段，而是 SFT → RLHF → IF-RL → 数学 RL → 代码 RL → SWE RL 逐域推进；每阶段只面对同质数据，课程（如回复长度扩展）与超参可逐域单独设计，上一阶段 checkpoint 即下一阶段热启动。所有 RLVR 阶段共用一个配方（GRPO + token 级损失、无 KL 正则、超长过滤、代码切换惩罚），差异只在数据与采样温度。
  - **顺序有理由**：数学 RL 前置以热启动代码 RL（稳定训练并增强通用推理）；IF-RL 紧跟 RLHF，因为它会拉低数学/代码分数，须由后续阶段修复；SWE RL 最专门，放最后。
  - **RLHF 前置会提升推理**：Half-Half（每 batch 两模式均分）在统一模型上同时拿到最高 ArenaHard（风格控制下亦然）与更好的数学/代码分数；只在 thinking 模式做 RLHF 反而更差——对齐与推理在 RL 阶段不是两笔独立预算。
  - **SWE RL 的无执行奖励**：奖励 = 生成补丁与金标准补丁的词法相似度（Unidiff）+ Kimi-Dev-72B 判定的语义相似度（"YES" token 概率），绕开"能同时跑多少 Docker 实例决定数据集规模"的瓶颈；奖励塑形（低于 0.5 置 0）压噪声，代码修复训练集 9.8K 样本。
  - **结果**：14B-Thinking 在 LiveCodeBench v5/v6 上 78.0 / 74.8，超过其 SFT 教师 DeepSeek-R1-0528（74.8 / 73.3）；SWE-bench Verified 43.1 pass@1（DeepSWE-32B 42.2）；IOI 2025 总分 343.37（银牌水平，≤1000 次生成、每题 ≤50 次官方提交），第 2 题 _Triples_ 90.37 分超过 OpenAI 内部 IOI 金牌模型的 75.29。8B 统一模型在 SWE-bench Verified 上 37.2，与 8B-Thinking 的 38.5 接近——SFT 阶段 26.1 对 30.2 的差距被级联 RL 大幅弥合。
- **技术价值**：A 级（不是新算法，而是把"多阶段 RL 怎么排"讲清并给出完整超参数与消融；三条可迁移结论：顺序即课程、RLHF 兼任推理增益、无执行奖励可扩展 RL 数据）
- **为何收录**：仓库后训练/RL 支线缺的正是"配方层"——已收录条目多为单点技术（蒸馏、LoRA 变体、评测方法、单个模型报告），本篇给的是流水线级的顺序论据与对照数字，且公开训练与数据配方。与既有蒸馏类、模型报告类条目互补而不重复。
- **反向理由（一并记录）**：(1) **维护面在仓库里属最重一档**（60 页、22 张表、16 个图形资产）；(2) **第三方不可独立复现**：数字依赖自家 checkpoint 与自家评测流水线，baseline 数字多为官方报告值，凡缺失由作者按自选配置补测；(3) **带产品叙事**：Nemotron 系列命名贯穿全文，读者需自行剥离；(4) **部分奖励被模型化**：无执行奖励的等价性未验证，作者自己在 §7.2 末尾把奖励模型训练留作未来工作——收录它等于接受"可用工程折中"这一层的证据强度。
- **抓取与档案说明**：arXiv LaTeXML HTML（v2，1,726,315 B）+ 60 页 PDF（1,491,288 B）双源。**弃用 Defuddle 导出稿**：本页 22 张表有三种载体（真表格元素、span.ltx_tabular、Table 1 的 SVG 彩片单元格），14 个内联 SVG 的标签靠 use 字形路径承载，通用转换器会剥掉 SVG 样式并把合并单元格塌陷成"每行列数相等、内容整体错位一列"；改由 tools/build_source.js（jsdom）从 HTML 确定性重建（translate/20261211-arxiv-2512-13607/00-fetch-log.md 有逐类对账）。16 个图形资产（15 SVG + 1 PNG）全部自包含（text=0、external object=0、无悬空 id），已本地嵌入 works/imgs/arxiv-2512-13607/。
- **未核对项（诚实记录）**：12 张编号图中只有 3 张**栅格化目视**，其余按同一 LaTeXML 生成路径推定、未逐张目视；22 张表做过非空单元格计数（3083 ≡ 3083）与数字 token 对 PDF 文本层 0 缺失核对，但未逐格复算派生值（如各阶段增量的平均值）；7 处提示词模板按原文保留英文未译；"正文零增写"以装配器断言（数学段与引用集合逐字符一致）+ 逐单元数字多重集守住，未做全文逐句人工回看。

### 167. KVCC：将 KV 缓存优化编译进生产推理引擎

- **原标题**：KVCC: Compiling KV Cache Optimizations into Production Inference Engines
- **作者**：Yuyang Huang、Yuhan Liu、Rui Zhang、Junchen Jiang（University of Chicago；UC Santa Cruz；Tensormesh Inc.）
- **日期**：2026-12-10
- **类型**：学术论文（ML 系统 / LLM 推理引擎 / 编译器与 DSL）
- **来源**：arXiv:2612.16243v1 [cs.LG]（交叉 cs.DC / cs.PL；29 页；正文 8 节 + 附录 A–E；9 图 12 表 15 段 Python 程序 59 条文献）
- **译文**：[works/arxiv-2612-16243-translation.md](../works/arxiv-2612-16243-translation.md)
- **原文**：https://arxiv.org/abs/2612.16243 · [HTML](https://arxiv.org/html/2612.16243v1)
- **核心内容**：
  - **问题诊断**：KV 缓存优化（量化、token 驱逐、非前缀复用、稀疏注意力）在原型中收益大，却很少进入 vLLM/SGLang 等生产服务引擎。原因有二：研究者需按引擎内部语义重写方法，学习曲线陡峭；每项优化把额外逻辑注入多个核心模块、破坏固定不变量，带来维护开销与性能回退。PR 实证：2024-11 至 2026-05 两个引擎共 42,454 个 PR，仅 50 个（0.12%）尝试新增 KV 缓存优化，仅 8 个（16%）合并且全部是量化；50 个中 30 个（60%）改动至少三个核心模块，代码行数中位 1,018 行。
  - **两个洞察**：① 所有 KV 缓存优化都是数据并行程序，可由少量**计算操作**组合而成——映射（map）、归约（reduction）、索引（indexing）；② 它们读写的**引擎状态**只有 4 类（KV 缓存内容、每请求的清单 manifest、Q 向量、历史请求的 KV 缓存），对应的 7 个**状态操作**（load/store/read_manifest/commit_manifest/record/read/match）各自只涉及单个模块，可通过引擎已有的扩展接口以插件实现而不改源码。
  - **KVCC 三件套**：Python 嵌入式 DSL（KVView 虚拟连续视图 + 数据类 QWindow/Evidence/Selection + map/reduce/scatter_reduce/gather/cat/topk 等前端操作）、编译器（从数据类推断状态操作、按数据依赖把每个操作放到请求生命周期的最早阶段、为每阶段生成 IR）、运行时（在未修改的 vLLM/SGLang 中经扩展接口执行 IR 并在模块间传递数据）；另含内存规划与回收、执行优化（算子融合、代数重写等）。
  - **评测**：14 种方法（SnapKV、TOVA、Scissorhands、PyramidKV、TriAttention、Random Attention、Expected Attention、R-KV、QuaRot、TurboQuant、SAW-INT4、KIVI、CacheBlend、Quest）。与手写集成相比吞吐持平或更高、代码量少 22–631×；6 种此前无手写集成的方法输出吞吐最高提升 3.3×（LongBench 上最多 3.3×，MATH-500 上最多 1.7×）；执行消融中平均 ITL 最高降 4.69×；内存规划把每请求额外内存降 2.8–91×；MoE 模型 MiniMax-M2.7 与混合模型 Qwen3.5-9B 上同样提升。
- **技术价值**：A 级（系统/编译器层面的元抽象：把「每种方法手改引擎」变成「每个基本操作在引擎里实现一次、方法写成可移植程序」；方法论意义大于单个方法收益）
- **为何收录**：仓库收录范围明确包含「推理优化：KV-cache 优化」与「基础设施」，但既有条目多为具体 KV 压缩/驱逐方法（KIVI、SnapKV、CacheBlend、R-KV、TriAttention、QuaRot 等），缺少工程落地与跨引擎可移植的**元系统**视角。本文不提出新的压缩算法，而是把 KV 缓存优化从「重写引擎源码」降维为「编写一段可被编译的类 PyTorch 程序」，并以 14 种方法、两个引擎、5 个 vLLM 版本（KVCC 改动 ≤10 行）给出实证；与既有方法是上下位而非重复。
- **反向理由（一并记录）**：(1) **非算法/模型突破**——ML systems 与编译工作，不应读成新模型能力进展；(2) **自报评测与范围限制**——仅覆盖 vLLM/SGLang、H200 与 Qwen3-8B / MiniMax-M2.7 / Qwen3.5-9B / Mistral-7B，14 种方法实现为作者原型（文中说明在编程智能体协助下完成），无第三方独立复现，基线按各自引擎版本归一化存在版本混杂风险；(3) **强依赖引擎扩展接口**——结论建立在插件/钩子注册表稳定性上，若上游重构插件机制维护成本可能上升（表 3 仅覆盖 vLLM 0.30–0.34）；(4) **PR 研究外部效度**——关键词检索与标题分类可能漏检/误标，原文声明关联不等于因果；(5) **预印本**——2026-12-10 v1 未经同行评审，依赖的同年新模型/引擎版本后续可能变化。
- **抓取与档案说明**：arXiv LaTeXML HTML（922,932 B）+ 29 页 PDF 双源。Defuddle 仅抓 abs 页（3.5 KB）；复用 `tools/build_source.js` 从 HTML 确定性重建正文（9 图、12 表、59 条文献、1 条正文脚注），并用清单提取器从 base64 `data:` URI 解出附录 C/E 共 15 个 Python 代码清单（脚本原不识别）后插回。修复两类实质问题：① 图片目录沿用上一批 slug 的路径错误；② `build_source.js` 把引用锚点 `#bib.bibN` 的 key 当文献序号，本页 59 条中仅 2 条 key 与显示序号巧合相同（`SnapKV` 被错标 `[^1]`），建立 `key → 显示序号` 映射后全部重写，59 条定义与 59 条引用闭合。过程稿见 `translate/20261215-arxiv-2612-16243/`。
- **未核对项（诚实记录）**：正文、图表注与参考文献为分块并行全译后装配，结构与原文逐类对账（标题 16/19、9 图、12 表、15 代码块逐字一致、31 链接、178 个公式定界符、59 引用），但未逐句人工复核「零增写」；表内数字按原文照录未独立复算；15 段 Python 程序与注释保留英文原样；正文中「fork 服务引擎」等个别术语已统一处理未逐处回看。

### 168. 编码智能体能否加速社会科学？

- **原标题**：Can coding agents accelerate social science?
- **作者**：Thomas Lyttelton（肯塔基大学）、Maxim Massenkoff（Anthropic）、Nathan Wilmers（MIT Sloan & Anthropic）
- **日期**：2026-12-07
- **类型**：官方研究博客（随机对照试验 / AI 与科研生产力；配套 Anthropic Institute Working Paper No. 2026-03）
- **来源**：Anthropic Research（约 4,613 词；7 节 + 8 图 + 2 脚注 + 6 条参考文献；配套工作论文 69 页）
- **译文**：[works/anthropic-social-science-rct-translation.md](../works/anthropic-social-science-rct-translation.md)
- **原文**：https://www.anthropic.com/research/social-science-rct · [工作论文 PDF](https://www.anthropic.com/research/working-papers/2026-03/coding-agents-in-the-social-sciences.pdf)
- **核心内容**：
  - **研究设计**：2026-03 启动预注册 RCT；1,208 名美加定量社会科学家符合条件，248 名已是编码智能体常规使用者作为非随机早期采用者，其余 960 人随机分为处理组 400 人（2 个月免费 Claude Max / Claude Code）与对照组 560 人；基线、3 个月、6 个月三轮调查（6 个月回收率 82% / 79% / 70%）。
  - **采用扩散**：未处理人群常规使用率从 2026-03 的 20% 升至 2026-10 的 40%（经济学 39%→72%）；学科、职业阶段、院校层次与姓名性别差距持续存在；处理组六个月使用率 46% vs 对照 27%，免费期后 31% 自费购买 Claude Max（对照 14%）。
  - **使用环节**：处理组 AI 使用只在数据清洗（34% vs 25%）、分析与编码（42% vs 35%）、稳健性检验（39% vs 28%）、修订（约 35% vs 24%）显著增加，未扩展到选题构思、研究设计、文献综述等早期环节；早期采用者在全部 10 个环节的使用约为对照组两倍。
  - **主要结果（零结果）**：处理组启动实证项目多 14%，但投稿/公开论文仅多 4%（95% CI 跨零）；LLM 评分器（Claude Opus 5.5）给出的论文质量 +0.02 SD、论文投入 +0.05 SD（区间均跨零）。早期采用者多启动 24% 项目、多发表 27% 论文、质量 +0.28 SD、投入 +0.24 SD，但属非随机对比、存在正向选择。
  - **瓶颈解释**：数据获取（约 60% 受访者视为主要/中度约束）与写作是最常见瓶颈，处理组的 AI 使用集中在编码等后期环节，未指向这些瓶颈；早期采用者将 AI 用于更广泛的工作流重塑（含非编码任务）。
  - **观点调查（探索性）**：研究者普遍预期到 2030 年 AI 可在数据分析（89%）、数据收集（73%）、写作（70%）上媲美最优秀人类，但仅 36% 预期完整研究周期、29% 预期突破性发现；处理组与对照组观点差异很小，处理组反而略不预期裁减终身教授（40% vs 48%）。
- **技术价值**：中（非模型/算法突破；价值在稀缺的预注册 RCT 因果证据，以及对编码智能体生产力边界「非编码瓶颈」的解释）
- **为何收录**：仓库聚焦大模型技术进展与能力边界，本文是首个评估持续编码智能体访问对科研产出影响的随机对照试验，为「智能体式 AI 真实生产力边界」提供因果证据，填补仓库该盲区；与 `claude-shaped-science`（定性随笔）互补而非重复，并链接基线调查与 69 页完整工作论文。按仓库既有「模型能力研究 / AI 与社会经济影响」边界材料口径收录。
- **反向理由（一并记录）**：(1) **非技术突破**——不含模型/算法/系统创新，可能被误读为技术进展；(2) **利益关联**——研究由 Anthropic 资助/提供账户与 token，作者之一为 Anthropic 雇员，评分器为 Claude Opus 5.5 自评（工作论文以双盲/训练截断前后对照部分缓解，博客未展开）；(3) **外部效度有限**——仅美加定量社会科学家、邮件招募回应率约 2.7%、6 个月窗口、自报产出、处理仅两个月订阅，对照组存在约 27% 溢入采用，零结果不能推出「编码智能体无用」；(4) **时效性**——20%→40% 扩散数字半年内可能过时；(5) **内容相邻**——与 `works/claude-shaped-science-translation.md` 主题相近，需以「因果 RCT vs 定性随笔」区分。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown`（generic → Defuddle）全文抓取成功、未用 fallback；8 张正文图（webp→png，宽 1600px）+ 封面归档于 `works/imgs/anthropic-social-science-rct/`；另存原始 `source.html` 与链接的 69 页工作论文 PDF（文本层转 `source-full.md` 用于数字核对）。翻译为 refined 全文逐译；脚本核对数字、13 处外链、8 图、2 脚注、7 个 H2 无缺失；评审修正 2 处措辞（「两位」→「两倍」、「脉搏调查」→「脉冲式快速调查」）。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；论文原始数据与公开工作论文中的表格未独立复算；参考文献保留英文书目格式；图内英文标签保留原图未替换。

### 169. 教 AI 构建科学模型

- **原标题**：Teaching AI to build scientific models
- **作者**：Jakob Macke、Daniel Gedon、Stefan Wahl（ELLIS Institute Tübingen / 图宾根大学；Anthropic AI for Science 资助对象）
- **日期**：2026-11-06
- **类型**：官方研究博客（AI for Science 客座方法论随笔；边界材料）
- **来源**：Anthropic Research（约 3,675 词；5 节正文 + 致谢；2 张编号图 + 3 脚注）
- **译文**：[works/anthropic-teaching-ai-build-scientific-models-translation.md](../works/anthropic-teaching-ai-build-scientific-models-translation.md)
- **原文**：https://www.anthropic.com/research/teaching-ai-to-build-scientific-models
- **核心内容**：
  - **引例**：1951 年剑桥计算机停机，Huxley 用手摇机械计算器花三周求解 Hodgkin-Huxley 神经细胞方程（1963 年诺贝尔生理学或医学奖）。模型中的「四次方」当时只是拟合所需的有依据猜测，数十年后钾通道结构（四个相同部件围绕中央孔道）才验证了「四个带电粒子」假说。
  - **三步方案**：科学建模 = **构建**（模型组成与方程形式）→ **约束**（调参拟合测量）→ **解释**（模型对真实系统的含义），实践中反复迭代；AI 正越来越多参与每一步。
  - **约束**：贝叶斯推断给出参数分布而非单一拟合（消除「一组最佳参数藏起其他可能」的餐厅账单类比），但对复杂模型计算不可行；**基于模拟的推断（SBI）**随机采样参数 → 运行模拟器 → 训练神经网络反向推断，已用于中子星并合定位、宇宙学、结构生物学、地球物理与神经细胞模型。
  - **构建**：LLM 智能体可根据数据与自然语言描述自动写候选模型、运行、约束、比较、修改；但不同结构模型可同样好地解释数据，故应像约束参数一样返回加权、淘汰、变异的**模型分布**——共享特征受数据支持，分歧处指向下一实验。现有系统多在「重新发现已知模型」上测试，无已知答案的证据仍稀少。
  - **解释**：最难交给 AI，因为「理解」难以定义和度量；可能路径是扰动系统测试预测，或看输出是否帮助人类科学家理解（如量子实验设计系统输出可读程序）。完整模型分布对解释至关重要，也使预测更稳健；科学哲学家以「能否无需运行就推演出后果」衡量可理解性。
  - **尺度**：果蝇脑含 >100,000 神经元、人脑数百亿；完整连接组（124,635 细胞）支持大规模建模，但此时不存在单一正确模型（引 George Box「所有模型都是错的，但有些是有用的」）。未来问题是所有数据相容模型共享哪些性质、能推出哪些预测；最有用的实验是排除最多剩余模型的实验（气候模拟集合与 LHC 粒子物理解释同理）。
  - **结论**：AI 可在一个下午完成大量工作，但要提供理解，须交付「哪些部分被数据钉死、哪些仍开放、哪些备选失败、发现了什么新谜题」——构建过程本身提供洞察。
- **技术价值**：低（非模型/算法/实验突破；方法论随笔，观点多于证据，对「AI for Science 能力边界」有中等参考价值）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。按仓库「模型能力研究 / AI for Science 能力边界」边界材料口径收录：与 `claude-shaped-science`、`working-with-ai` 同属 Anthropic AI for Science / 能力边界随笔群，但 SBI、模型分布、解释可评估性与连接组尺度框架清晰，附 2026 年新文献，可作为该线入口；在元信息与条目中明确标注「方法论随笔 / 非技术突破」。
- **反向理由（一并记录）**：(1) **非技术突破**——无新模型、算法、实验、基准或可复现系统，信息密度低，可能稀释仓库「技术进展」定位；(2) **同类聚集**——与 `claude-shaped-science`、`working-with-ai` 题材相近，边际增益有限；(3) **时效性**——「多数系统只在重新发现已知模型上测试、无已知答案证据稀少」是 2026 年阶段性判断，可能快速过时；(4) **观点文**——论证依赖历史轶事与类比（餐厅账单），未给出系统评测。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown`（generic → Defuddle）一次成功、未用 fallback；2 张编号图（webp→png，宽 1600px）+ 封面归档于 `works/imgs/anthropic-teaching-ai-build-scientific-models/`；另存原始 `source.html` 对账。Defuddle 遗漏页面末尾 `Acknowledgments` 段，已从 HTML 取回补入 `source.md` 并补译。译文为 refined 全文逐译；脚本核对 37 处外链、2 图、6 个 H2（含致谢）、3 脚注、全部数字无缺失；评审发现并已修正 5 类问题（三次方/四次方语义、`spread` 表达、模型范围指代、术语表「布线图」统一及语序润色）。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；脚注 9 篇文献仅保留原文书目链接，未逐篇核对；图内英文标签保留原图未替换。

### 170. 构建稳健且领域自适应的表格基础模型

- **原标题**：Building Robust and Domain-Adapted Tabular Foundation Models
- **作者**：IBM Research（博客署名）；配套论文作者 Matthew Peroni（MIT、IBM）、Franck Le（IBM）、Vadim Sheinin（IBM）
- **日期**：2026-12-15
- **类型**：企业研究博客（NeurIPS 2026 论文解读；表格基础模型 / 合成数据预训练）
- **来源**：Hugging Face 博客 · IBM Research（约 2,100 词；7 节 + 8 张编号图 + 头图 + 公式图；配套 NeurIPS 2026 论文 arXiv:2611.10230v1）
- **译文**：[works/ibm-rad-tfm-translation.md](../works/ibm-rad-tfm-translation.md)
- **原文**：https://huggingface.co/blog/ibm-research/rad-tfm · [论文](https://arxiv.org/abs/2611.10230v1) · [NeurIPS poster + talk](https://neurips.cc/virtual/2026/loc/atlanta/poster/155295)
- **核心内容**：
  - **问题**：表格基础模型（TFM）完全在合成表格数据上预训练，训练分布本身可以设计；现有竞争性 TFM 多使用训练前设计好并保持固定的先验分布，可能欠代表参数空间中的某些区域，在特定领域表现不足。
  - **RAD-TFM**：把 SCM（结构因果模型）生成器分布当作优化对象，用「最优性差距」（TFM 相对贝叶斯最优预测器的额外损失）寻找对该模型难但可学的任务；用分布鲁棒优化（DRO）把对抗搜索约束在参考分布附近；参考分布由真实数据集的元特征（表结构、几何、可学习性）经贝叶斯优化与最优传输学出。交替搜索与继续训练，不改 TFM 架构或推理。
  - **TabPFN V2 / TabICL V2 结果**：额外合成训练数据集 <100,000 个（<0.1% 原始预训练数据），6 个基准上平均归一化 ROC-AUC 最高 +10.8 个百分点；TabPertNet（70 数据集）上反超至少一个此前更强传统算法的数据集从常规微调的 1 个增至 18 个；TabICL V2 在 177 数据集上平均归一化 AUC 0.837→0.868（算力匹配常规微调 0.850）；真实数据直接长微调可能退化，域对齐鲁棒合成数据保持增益。
  - **扩展到 NVIDIA Kumo-large**：以 TabPFN-3.5 为参考模型做对抗搜索，经受控实验隔离出 Kumo 对「数值依赖型缺失」（缺失概率强烈依赖数值本身，如低于检测限未报告）的系统弱点；每轮仅用 15,000 个合成数据集继续训练（一半缺失配置、一半宽先验），该机制下 log-loss 胜率 12%→92%，平均 log-loss 差距 +0.022→−0.016，其他合成情形保持或提升，206 个真实数据集基准无整体退化。
  - **真实数据迁移**：向 40 个完整真实数据集注入数值依赖缺失（最严重 77% 单元格缺失），Kumo 胜过 TabPFN-3.5 的数据集比例 30%→60%，AUC +1.7 个百分点；60% 随机缺失无明显变化。16 个天然缺失数据集平均增益有限，但 PhysioNet 2019 早期脓毒症预测三个评估划分全胜（未训练该数据集），KDDCup09 流失预测 AUC 0.703→0.720。
  - **局限**：依赖合成生成器族的表达能力——外汇实验中重加权非时序生成器无法弥补缺失的时序结构，纳入时序机制可改善对齐；末尾两段为 IBM 行业落地展望。
- **技术价值**：高（方法层创新：把 TFM 合成预训练分布作为优化变量，最优性差距 + DRO 领域对齐 + 对抗式继续训练，不改架构/推理；以 <0.1% 预训练数据刷新多条 TFM 基准，并示范定位与修复前沿商业模型缺失机制弱点）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库既有条目中无 TabPFN / TabICL / 表格基础模型 / SCM 合成数据预训练内容；TFM 是基础模型的重要非语言分支，本篇填补「数据工程 / 合成数据分布设计 / 预训练方法论 / 模型弱点诊断」盲区，与既有条目无重复。
- **反向理由（一并记录）**：(1) **体裁为研究博客而非论文本身**——方法与可复现细节须回 arXiv:2611.10230v1；(2) **Kumo 部分为「论文之后实验」**——仅有博客口径，无同行评议细节与独立复现；(3) **末尾行业展望为厂商宣传**——医疗、金融服务客户用例未给具体数字；(4) **时效性**——2026 年 12 月博客，依赖同期 NVIDIA Kumo-large / TabPFN-3.5 等模型版本。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown`（generic → Defuddle）一次成功、未用 fallback；8 张编号图 + 头图 + 公式图 + 封面归档于 `works/imgs/ibm-rad-tfm/`；另存原始 `source.html` 与配套论文 arXiv:2611.10230v1 HTML（`source-full.md`）对账。译文为 refined 全文逐译；审校修复 draft 的图号整体错位与一条虚假译者注，评审抽查全部关键数字、5 个外链、8 张编号图与论文一致，并采纳 2 处措辞建议（「可能多达数百万个」「给出最优损失的一个下界估计」）。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；论文附录与实验超参未逐项复算，仅核对博客引用的关键数字；图内英文标签保留原图未替换；公式图为原图保留，未重排 LaTeX。

### 171. 预测式稀疏自编码器：面向时序基础模型机制可解释性的 JEPA 目标

- **原标题**：Predictive Sparse Autoencoders: A JEPA Objective for Mechanistic Interpretability of Time-Series Foundation Models
- **作者**：Mohamed Zaouidi、Amel Bouzeghoub、Sophie Chabridon（SAMOVAR, Télécom SudParis, Institut Polytechnique de Paris）
- **日期**：2026-12-12
- **类型**：学术论文（机制可解释性 / 时序基础模型 / 稀疏自编码器与 JEPA 目标）
- **来源**：arXiv:2612.19921v1（cs.LG / cs.AI；9 页；4 图 2 表 9 公式 28 条参考文献）
- **译文**：[works/arxiv-2612-19921-translation.md](../works/arxiv-2612-19921-translation.md)
- **原文**：https://arxiv.org/abs/2612.19921
- **核心内容**：
  - **问题**：现有应用于时序基础模型（TSFM）的稀疏自编码器（SAE）逐位置重建激活，忽略预测器内部状态本应承载的时间结构；既有结果因此偏重突发动态、漏掉周期/趋势，而对比式 Temporal SAE 把潜变量转移偏向恒等映射，抑制斜率、极值等局部概念。
  - **JEPA-SAE**：训练时在稀疏字典外增加 EMA 目标编码器与潜空间预测器 $P$：上下文编码器产生位置 $t$ 的稀疏编码 $\mathbf{z}_t$，$P$ 将其推进一位并经同一稀疏非线性得到 $\hat{\mathbf{z}}_{t+1}$，用 $L_1$ 损失匹配目标编码器从 $\mathbf{a}_{t+1}$ 算出的 $\mathbf{z}_{t+1}$（停梯度）。$P$ 与目标编码器只在训练期存在，推理时丢弃，JEPA-SAE 退化为标准 SAE、接口不变。
  - **训练**：骨干为 Matryoshka SAE + BatchTopK；Moirai 2.0（$d=384$）上 $m=6086$、$m/dpprox15.8$、$k=20$、$G=3$ 前缀 $(600,5486,6086)$、$lpha=1$、$	au=0.996$、学习率 $5	imes10^{-3}$、单块 V100；另在 Timer（$d=1024$）与层 3/5、$k\in\{20,40,80,160\}$ 上扩展（文中称见附录，但 v1 无附录）。
  - **RQ1 重建与行为**：$L_0=20$ 时 JEPA-SAE FVE 0.82、损失恢复率 0.93，仅重建 Matryoshka 骨干为 0.79/0.89；$L_0=40$ 时二者差距 ≤0.01；Top-$k$ 重建最优但 JEPA-SAE 在紧预算下超过自身骨干。
  - **RQ2 稀疏探测**：LOTSA 域身份探测（16 类）随 $k=1/2/5$ 均为最高（5 个潜变量 0.89 vs 最强基线 0.84）；ETT 分布外 9 个时间概念中 8 个达到最佳或并列最佳（斜率 0.94、窗口级 0.74–0.77、局部最小 0.68 并列），仅突刺接近随机。
  - **RQ3 定向干预**：固定消融 10 个潜变量，TPP 在 $L_0=40$ 得分 0.087 vs 骨干 0.042；SCR 是唯一在所有预算下为正的字典（$L_0\le80$ 约 0.18），基线均在某处转负。
  - **消融**：无预测（$lpha=0$）在斜率/周期性损失 0.04/0.10；地平线 $t+4$ 周期性最好（0.76）但 FVE 降至 0.76；在线目标与过去目标 FVE 最高（0.84）却把周期性压到 0.50/0.56，证明收益来自向前预测而非额外训练信号。
  - **局限**：主结果仅单一模型/层/稀疏配置；附录缺失；评测为代理概念且概念由输入序列按阈值定义，未验证人类可读性；无代码、无 seed/方差；预印本。
- **技术价值**：中高（方法论有新意：把 JEPA 潜空间预测目标引入 SAE，要求潜变量同时重建当前激活并预测下一步编码；对照与干预实验完整，填时序基础模型机制可解释性空白；非重大突破且范围偏窄）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库既有 SAE 可解释性条目集中在 LLM（如 SAE 稀疏特征因果触发 CoT、权重空间干预等），无 TSFM（Chronos/Moirai/Timer）机制可解释性、无 SAE 用于非语言基础模型、无 JEPA 式目标用于可解释性的内容；填补「机制可解释性 × 时序基础模型 × 表示学习目标设计」交叉盲区，与既有条目无主题重复。
- **反向理由（一并记录）**：(1) **范围与可复现性有限**——主结果仅 Moirai 2.0 第 3 层 $k=20$，Timer 与其他扫描仅指向不存在的附录，无代码、无方差/seed；(2) **代理指标**——9 个概念由输入序列按阈值构造，可解码/可隔离不等于人类可理解特征描述；(3) **稿件完整性存疑**——v1 源码包无附录但正文多处引用附录算法与实验；(4) **预印本**——2026-12-12 v1，未经同行评审。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML（LaTeXML）经 `tools/build_source.js` 确定性重建，与 9 页 PDF 对账；4 张图（1 PNG + 3 SVG）归档于 `works/imgs/arxiv-2612-19921/`；另存 `source-full.html` / `source-full.pdf`。修正 HTML `bib.bibN` 内部 key 与渲染显示序号错位（28 条引用映射后闭合）、公式 (2)(3) 合并伪影与 `&lt;` 残留。译文 refined 全文逐译；评审发现漏译图 1、黑箱解释器引用误标 `[^21][^22]`，均已修复并按修正后编号系统校对全篇 62 处引用（零 mismatch），补回图 1 及图注，修正「靠前的字前缀」等笔误。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表格数字照录未独立复算；参考文献保留英文原文；原文提及但缺失的附录内容未补译。

### 172. 创造智能：AGI 的计算基础

- **原标题**：Creating Intelligence: A Computational Foundation for AGI
- **作者**：Peter Overmann（独立研究者，单作者）
- **日期**：2026-12-13（v2；v1 2026-06-30）
- **类型**：理论专著式预印本（超维计算 / 集合论 / 拓扑联想记忆 / 计算神经科学）
- **来源**：arXiv:2606.31819v2（cs.AI；156 页；58 图 10 表 53 公式块 37 条参考文献；开源 C 参考实现 https://github.com/PeterOvermann/CreatingIntelligence）
- **译文**：[works/arxiv-2606-31819-translation.md](../works/arxiv-2606-31819-translation.md)
- **原文**：https://arxiv.org/abs/2606.31819
- **核心内容**：
  - **主张**：以稀疏二值数据（离散集合，对应生物神经群体编码与超维计算中的稀疏超向量）取代连续权重与矩阵乘法；核心机制是三阶二值联想网络（拓扑联想记忆）配合 k 胜者全取（kWTA）检索，在组合式扩展的隐藏层上自然涌现联想记忆并执行子集匹配。
  - **学习与统一算法**：学习由拓扑可塑性驱动（开关单个连接）而非标量权重调整；自联想与异联想统一为「基于子集匹配与最近邻检索的信息提取」单一核心算法，常数时间检索，在感知数据（SDR）与符号（SHR）间桥接；提供约 50 行高层代码的 C 参考实现。
  - **容量与性质**：给出名义容量（半满密度 $
ho^*=0.5$）、自联想/异联想容量、存储效率 $pprox L/\ln 2$、多分区与检索容量及匹配阈值解析式；讨论噪声容忍、已知/未知分离、假阳性与隐藏团结构；$N=1000,P=10$ 名义容量 769,393 异联想、自联想 959,818。
  - **集合计算与记忆操作**：bundling、block coding、多重集、随机子采样（capping/decimation）、置换；自联想更新规则（替换/增广/重合/补集/差分/残差）、双向联想（BAM）、三元组存储、超联想、迭代分解、绑定与序列/指针链；异联想监督/预测学习、状态转移记忆；时间联想记忆与上下文输入。
  - **电路与实现**：数据流两相时钟（tick-tock）电路图元、递归/混响电路/储层架构；手写数字分类（MNIST 70,000 张、28×28、约 1% 稀疏、约 96%）；视觉场景图、语义相似度、框架、图随机游走；标准 C 内核（约 $\mathcal{O}(P^2)$，60 万写/10 万读每秒）；后 GPU 硬件（DRAM 行内 OR 位向量、NAND 页、联想连接机、存内计算路线）。
  - **神经科学映射与变体**：小脑、新皮层、海马 CA3 连接组（三元组零模型检验）、学习/记忆位点、绑定问题、童年失忆、阈值调制、随机子采样神经等价等推测；非二值存储、记忆衰减、交叉联想、级联 kWTA、原始记忆检索；附录容量计算、二阶网络对比、与深度学习关系。
- **技术价值**：中（偏中低）（三阶二值联想网络、子集匹配、kWTA 迭代精化、容量解析推导与 C 参考实现真实可复算，但相对 Willshaw 网络/稀疏联想记忆/Triadic Memory 属增量重构；无 LLM 或大规模实验，唯一分类实验为 MNIST 约 96% 单次演示）
- **为何收录**：用户经人类闸门明确选择 `works/` 正式收录，以覆盖非主流 AGI 理论路线 / 联想记忆与 HDC 方向。仓库既有条目无 Overmann、Willshaw、HDC 或稀疏联想记忆内容，与 #133 3D-NAND-CIM 及存内/神经形态支线相邻但不重复。**明确标注：理论预印本、单作者、无同行评审、非 LLM 突破。**
- **反向理由（一并记录）**：(1) **非仓库定义的技术进展**——无新模型、无 LLM/基准实验、无同行评审，MNIST 实验未与主流基线对照；(2) **大量不可验证推测**——小脑、新皮层柱、海马、童年失忆、树突开关等神经科学映射为作者自述猜想，尾部后 GPU 硬件亦为假想方案；(3) **自创术语体系**——SHR、topological plasticity、heteroencoding 等只有本文一个来源，外部可对照性低；(4) **篇幅与体裁**——156 页 4.4 万英文词（中译约 11.7 万汉字）理论专著式预印本，正式收录位的信息/可信度比偏低，观察项本更合适；(5) **时效与版本**——2026-12 v2 单作者预印本，后续可能大改。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML v2（LaTeXML）经 `tools/build_source.js` 确定性重建，与 156 页 PDF 对账；58 张图（源码包 assets PNG）归档于 `works/imgs/arxiv-2606-31819/`。原文表格无编号标题、正文引用为作者-年份纯文本；重建时清除 `Table ?` 占位与重复 References，修正 frontmatter。译文 refined 分 14 块并行全文逐译；合并校验 100 标题、58 图链接、88 行表格、53 公式块逐式一致、37 条参考文献、2 处外链零缺失；独立评审抽查 8 章数字/公式/图注一致，已修复「K 胜者全取」大小写、零宽字符与「（pool）」夹注。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表格数字照录未独立复算；参考文献保留英文原文；译文对少数长句仍可继续润色；未独立运行作者 C 实现复现性能数字。

### 173. Let2Gain：基于 2T 增益单元存储器的 2.5D Chiplet 架构高效 LLM 推理

- **原标题**：Let2Gain: Efficient LLM Inference on 2.5D Chiplet Architecture using 2T Gain-Cell Memory
- **作者**：Arkapravo Ghosh、XinXin Wang、Shuhan Liu、Varun Manjunath、H.-S. Philip Wong、Priyadarshini Panda（USC Ming Hsieh ECE / Yale ECE / Stanford EE）
- **日期**：2026-11-30（v1）
- **类型**：学术论文（计算机体系结构 / 2.5D chiplet / 2T GainCell 短保留存储器 / LLM 推理缓存层次）
- **来源**：arXiv:2611.40538v1（cs.AR；14 页；18 图 9 表 3 算法 31 编号公式 41 条参考文献）
- **译文**：[works/arxiv-2611-40538-translation.md](../works/arxiv-2611-40538-translation.md)
- **原文**：https://arxiv.org/abs/2611.40538
- **核心内容**：
  - **问题**：LLM 推理中片上 SRAM 缓存层次主导能耗与面积（L1 访问 + L2 漏电占推理总能耗 49–78%，占封装面积 57.4%）；2T GainCell（GC）密度更高、漏电低一个量级，但保留时间和读写带宽有限，此前未被作为 2.5D 加速器的通用片上缓存系统评估。
  - **Let2Gain 框架**：Mapper and Scheduler（模拟退火搜索 ILS + layer-to-core 映射，成本函数可配置为延迟/能量/EDAP）→ Data Lifetime Profiler（统计 L1/L2 数据 tile 生命周期）→ Data-to-Cache Mapper（按生命周期升序把短命数据放入 GC，最小化刷新能量）→ Refresh Energy Profiler（热模拟引导刷新能耗）→ Top-Level ELA unit → Floorplan Generator + HotSpot 6.0 热图 → Iterative Solver（温度 ↔ 保留时间 ↔ ELA 迭代至稳态）。
  - **硬件假设**：类 Simba 2.5D 系统，TSMC 40nm、790 MHz、36 个计算核（9 个计算裸片）+ 6 个 I/O 裸片；L1 采用 Si-Si GC（保留 20 μs、带宽 128 GB/s），L2 采用 OS-Si GC（保留 200 μs、带宽 64 GB/s）；与 6T SRAM（1.56 pJ/bit 动态能耗、263.64 mW 漏电、0.80 μm²/bit、256 GB/s）对比。
  - **关键结果**：中等规模缓存下几乎所有数据 tile 均在保留期内，刷新能耗 <1%；纯 GC 缓存层次推理能耗最多降 2.15×，效率（tokens/s/(W·mm²)）最多升 2.83×，峰值温度最多降 17°C（预填充）/4.2°C（解码），代价是 TTFT 最高 1.88×、总运行时间最多 +21%（推理速度最多慢 1.21×）；覆盖 5 个 LLM（Gemma-2 2B、Llama-3 3B、Qwen2 7B、Llama-3 8B、Mistral-Nemo 12B）× 5 个工作负载 = 25 对，batch 8/32/64，W8A8KV8。
  - **DSE 与消融**：吞吐优先设计偏好混合 GC-SRAM（与 SRAM 等运行时效率最高 2.2×，解码型最高 2.2×、预填充型 1.8×），能量/EDAP 最优设计收敛到纯 GC（≥2× 提升且等吞吐）；L2 缓存放大时预填充型任务刷新开销最高 38.8%，但大缓存配置从 GC 获益最多（效率最高 5.03×）。
  - **局限**：依赖自建模拟器与 OpenGCRAM/CACTI/HotSpot 参数，无开源代码、无硅验证；预印本。
- **技术价值**：中（偏上）（首次系统研究 2T GainCell 作为 2.5D LLM 加速器通用片上缓存的能量-保留-带宽-热权衡，框架组件完整、实验覆盖较广、DSE 与消融充分；但属体系结构模拟研究，非模型算法突破，且无开源代码与硅验证）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 3D-NAND-CIM（#133）、HBF/FLINT、分离式推理、GPU 存储层次逆向等硬件条目，但无「2.5D chiplet + 短保留存储器替代 SRAM 缓存层次」条目；填补「新型片上存储器件 × chiplet × 热-能耗联合 DSE」细分硬件支线，与既有条目互补不重复。
- **反向理由（一并记录）**：(1) **预印本、纯模拟**——2026-11-30 v1，未经同行评议，结果来自自建模拟器与外部代价模型，无硅验证、无开源代码，复现门槛高；(2) **领域偏硬件器件与体系结构仿真**——非模型算法/训练突破，与仓库模型主线边际相关性中等；(3) **原文自身笔误**——正文 4 处将加速器参数表误引为 Table V（应为 Table IV），译文已更正并在译者说明标注；表 VIII 红/蓝着色在 Markdown 表中丢失，正文保留文字说明。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML（LaTeXML）经 `tools/build_source.js` 适配重建，与 14 页 PDF 对账；18 张图归档于 `works/imgs/arxiv-2611-40538/`；另存 `source-full.html` / `source-full.pdf`。重建修正包括 `Fig. N` 图注提取、罗马表号 Table I–IX（Table IV/V 嵌套子表展开）、`span.ltx_tabular` 表格抽取、Algorithm 1–3 算法块抽取、HTML 内部 bib key → 显示序号 1–41 映射与排序、align 多 math 合并伪影与 `&lt;` 实体残留。译文 refined 全文逐译；独立评审抽查 18 图、9 表数值序列（表 II、IV–IX 逐一一致）、33 个行间公式、41 条文献、119 处引用与关键数字，并修正原文继承的 4 处表 IV/V 交叉引用、算法 1–3 自然语言短语中文化、效率指标格式与表 VIII 着色说明。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表 VIII/IX 数值仅程序化核对序列，未独立复算；参考文献保留英文原文；图内英文标签保留原图未替换；原文提及的「Llama-3.2 3B」与别处「Llama-3 3B」写法差异按原文保留。

### 174. WaferSim：利用晶圆级空间架构实现大规模并行 RTL 仿真

- **原标题**：WaferSim: Exploiting Wafer-Scale Spatial Architectures for Massively Parallel RTL Simulation
- **作者**：Soheil Gholami Shahrouz、Yulang Luo、Vaughn Betz（多伦多大学电气与计算机工程系；Vaughn Betz 兼 Cerebras Systems）
- **日期**：2026-12-08（v1）
- **类型**：学术论文（计算机体系结构 / 晶圆级空间加速 / 并行 RTL 仿真 / FPGA 布局布线复用）
- **来源**：arXiv:2612.14096v1（cs.AR；ACM B.6.3, C.1.4；约 6,400 词；5 张编号图/11 个图形资产 1 张表 43 条参考文献）
- **译文**：[works/arxiv-2612-14096-translation.md](../works/arxiv-2612-14096-translation.md)
- **原文**：https://arxiv.org/abs/2612.14096
- **核心内容**：
  - **问题**：周期精确 RTL 仿真在验证中占比高（2024 Wilson 报告：验证占设计工程师 49% 时间，仅 14% 项目首次硅片成功），但并行性细粒度——单线程性能停滞，多核 CPU 受限于同步与缓存一致性，GPU 不适合不规则通信密集负载，FPGA 仿真编译耗时高达数小时、多 FPGA 需划分。
  - **WaferSim 架构**：把 RTL 仿真映射到 Cerebras WSE-2（850,000 个 PE 二维网格、48 KB 本地 SRAM/PE、1.1 GHz 处理器、24 色静态路由、32 位 wavelet、5 条双向链路/路由器）。在时序元件边界切分电路，每个状态持有者（寄存器或存储块）分配给一个 PE；PE 接收依赖状态、求值组合逻辑锥，并通过 mesh NoC 组播更新值；每周期只需一个 BSP 屏障（双缓冲输入，计算与通信重叠）。
  - **关键建模**：把晶圆映射表述为 FPGA 布局布线问题，经基于 CIRCT 的前端（Slang → Moore → hw/comb/seq → Arcilator Arc IR）生成抽象网表：每个状态元件为一个单元、每个寄存器值为一条网络（超边），以扩展 BLIF 单黑盒原语交给几乎未修改的 VPR；自定义 VPR 架构模型匹配 WSE-2（单 tile 类型、$N_c$ 输入/输出引脚、按颜色隔离的轨道与开关盒单入口约束）；后端生成 CSL 内核与顶层布局，由 `cslc` 编译。
  - **关键结果**：相对单线程 Verilator 5.020 最高 18.5×（`montecarlo` 18.53×；`fft-2048` 3.91×、`bitcoin` 2.79×、`conv2d` 3.35×）；`montecarlo` 复制 1→4 份时 WaferSim 频率仅降 15%（542.9→463.5 kHz），最快 Verilator 配置降 68%（48.6→15.8 kHz），加速比从 11.2× 升至 29.4×；编译时间由 `cslc` 主导（88–96%），除 `conv2d` 外快于 FPGA CAD 流程；VPR 比 Vivado 流程快 11.5×–276×（montecarlo 11.9×），原因包括抽象网表小 40×（7,385 原语 vs 294,139）与更简单的器件模型。
  - **负载分析**：`fft-2048` 计算近乎均匀（最忙 PE 仅为中位 1.3×）；`montecarlo` 严重不均（热点 PE 高达 1900 晶圆周期/仿真周期，中位仅 170），体同步屏障使多数 PE 空转；未来工作计划按连通性打包多个低计算量状态元件并拆分大存储块。
  - **局限**：作者无 WSE-2 硬件，全部 WSE 结果来自 Cerebras SDK 2.10.0 周期精确模拟器；仅 4 个基准；无开源代码；预印本，偏硬件验证/EDA。
- **技术价值**：中（偏上）（首次把周期精确 RTL 仿真映射到 WSE-2 晶圆级空间架构，并巧妙复用 VPR 作为空间映射器；方法、架构模型与实验数据完整，但无真机实测、比较范围有限、无开源代码，属硬件/EDA 外围支线）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 Cerebras 分离式推理、MFlashKV、Let2Gain 2.5D chiplet、3D-NAND-CIM、量子体系结构仿真等硬件支线条目，但无「晶圆级空间架构加速 RTL 仿真/EDA 验证」条目，互补不重复。
- **反向理由（一并记录）**：(1) **预印本、无真机**——2026-12-08 v1，未经同行评议，WSE 结果来自 SDK 周期精确互连网络模拟器；(2) **领域偏硬件验证/EDA**——非大模型算法或训练技术突破，与仓库主线关联偏外围；(3) **比较范围有限**——仅 4 个基准、基线为单线程 Verilator 与 Vivado FPGA 流程，未覆盖 RepCut/Parendi 等多核/众核仿真器实测；(4) **图内英文标签**保留原图，多面板图拆为多张图片按子图顺序嵌入；(5) **无开源代码**。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML（LaTeXML，2612.14096v1）经适配的 `tools/build_source.js` 确定性重建并与 PDF 对账；5 张编号图（图 2/4/5 为多面板，合计 11 个图形资产：6 个内联 SVG 提取 + 3 个外链 SVG + 2 个 PNG）归档于 `works/imgs/arxiv-2612-14096/`；表 I 两级表头展开为 6×11。译文 refined 全文逐译；自检修正初稿漏图块与一处字符损坏，核对 11 图、表 I 数值、43 条引用与文献及关键数字。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表 I 数值照录未独立复算；参考文献保留英文原文；内联/外链 SVG 仅核对文件形态与 id 完整性，未逐张目视渲染；图内英文标签保留原图未替换。

### 175. 面向单 GPU 容量密集型 LLM 推理的高带宽闪存延迟容忍集成

- **原标题**：Latency Tolerant Integration of High-Bandwidth Flash for Capacity-Intensive LLM Inference on a Single GPU
- **作者**：Hakam Atassi、Noa Zilberman、Amro Awad（University of Oxford）
- **日期**：2026-12-10（v1）
- **类型**：学术论文（计算机体系结构 / HBF-HBM 异构内存 / MoE 推理 / 专家迁移引擎 / 干扰感知内存调度）
- **来源**：arXiv:2612.17137v1（cs.AR；ACM C.1.4, B.3.2；13 页；12 图 5 表 2 代码清单 69 条参考文献）
- **译文**：[works/arxiv-2612-17137-translation.md](../works/arxiv-2612-17137-translation.md)
- **原文**：https://arxiv.org/abs/2612.17137
- **核心内容**：
  - **问题**：最新 MoE 模型（MiniMax-M2.5、GLM-4.7、Qwen3.5-397B）所需显存高达 H200 HBM 容量的 5.8×；HBF 以 16× 密度弥补容量缺口，但读延迟高 100–1000× 且带宽更低。前端预取让 SM 直接读 HBF，受 MSHR 数量限制仅达类 DRAM 延迟下带宽的 0.32×；后端预取在 HBF 封装内暂存，受低带宽限制，且在 1:5 HBM:HBF 配置下增加 HBM 堆栈反而因容量失衡使解码吞吐下降 2.74×–3.23×。
  - **中端迁移与 HBFetch**：专家常驻 HBF，稠密权重与 KV 缓存放 HBM，HBM 剩余容量划出专家缓存（每模型 16 GiB）；GPU 在每层执行间隙以专用迁移引擎把下一层专家从 HBF 搬入专家缓存，SM 只读 HBM。利用 MoE 解码层留下的空闲 HBM 带宽（每层可迁移 210–411 MiB vs 下一层访问 108–360 MiB）隐藏迁移延迟；路由器预测下一层专家准确率 77%–85%，每 token 仅 1.1–1.8 个专家需走需求迁移关键路径。
  - **三项关键机制**：① **copy list**：GPU 内核在运行时写入专家描述符，主机提前排队 `LAUNCH_LIST` 命令并用现有信号量同步，消除 25 μs 中位数主机往返（19–44 μs/layer）；② **迁移引擎**：4 KiB 块粒度追踪，8 KiB 直接索引块表替代 107K 项 MSHR/CAM 条目，每请求 10 位追踪索引，64 KiB 回复缓冲区容忍 SM 请求优先；③ **干扰感知调度**：分离迁移与 SM 的 FR-FCFS 队列、最长 256 条列命令的行突发、64 请求积压 + 8 DRAM 周期空闲或 10 μs 最大请求年龄触发。
  - **关键结果**：Accel-Sim 模拟 H200（4 HBM + 2 HBF 堆栈，88 GiB + 1024 GiB），解码较后端预取几何平均提升 1.21×、较朴素 CE 提升 1.17×、较 SGLang PCIe 专家卸载提升 7.96×；单 GPU 可服务最高 5.8× HBM 容量模型，解码 15–52 tokens/s；干扰感知调度使 SM 行激活/预充电仅比无迁移多 <3%，迁移命令降 1.57×–1.98×、读写切换降 2.98×–5.55×；消融显示 4:2 为最佳堆栈配比，HBF 带宽 0.125× 时退化为与 CE 相当。
  - **局限**：纯模拟（SGLang 基线在真实 H200 测量），无硅验证、无开源代码/轨迹；HBF 参数依赖 OCP 0.7.0 规范假设；预印本 v1。
- **技术价值**：高（提出 HBF-HBM 异构内存的「中端迁移」架构，机制完整覆盖数据移动、跟踪结构与内存调度；在 3 个 MoE 模型与 5 个基线上结果清晰，但属硬件/系统模拟研究，非模型算法突破，无开源代码与硅验证）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 #49 FlashAccel 与 #50 FLINT 等 HBF 推理系统条目及 MoE/存储层次硬件支线，但无「GPU 运行时专家迁移引擎 + copy list + 干扰感知调度」条目；与既有 HBF 条目互补不重复，填补 HBF 主机无关迁移盲区。
- **反向理由（一并记录）**：(1) **预印本、纯模拟**——2026-12-10 v1，未经同行评议，主结果来自 Accel-Sim，HBF 参数基于 OCP 0.7.0 规范假设，规范演进而可能影响结论；(2) **无开源代码与轨迹**——复现门槛高；(3) **领域偏硬件/系统**——与仓库模型算法主线关联为外围硬件支线；(4) **生成式 AI 声明**——原文声明生成式 AI 工具协助文本编辑与绘图脚本，思想与结果归作者；(5) **图内英文标注**保留原图未本地化。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML（LaTeXML，2612.17137v1）经适配的 `tools/build_source.js` 确定性重建并与 13 页 PDF、LaTeX 源码对账；HTML 中 12 张图为 `ltx_missing_image`，改由 arXiv e-print 源码包 `figures/` 下 12 个原始矢量图 PDF 以 300 dpi 渲染为 PNG，归档于 `works/imgs/arxiv-2612-17137/`（fig01–fig12）。重建时恢复 PDF 数字引用编号 `[1]`–`[69]` 与脚注 `[^N]`、修正 LaTeXML 因 listing 计入图计数器导致的图号偏移（1,3–13 → 1–12）、修正清单编号（Listing 1 Methods / Listing 2 APIs）与 HTML 实体转义、按 LaTeX 源补全 Table 4 左右并排子表与 Table 5 多行模型标签。译文 refined 分 4 块全文逐译；合并校验 209 处引用多重集一致、12 图路径/图号、5 表、2 清单、6 脚注标记一致，数字 token 程序化核对一致，另修订 10 处表达/术语问题。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表格数值照录未独立复算；参考文献保留英文原文；图内英文标签保留原图未替换；未独立运行论文模拟器复现性能数字。

### 176. PolyPUM：基于动态数制选择的高性能 DRAM 内计算

- **原标题**：PolyPUM: High Performance Processing-Using-DRAM via Dynamic Number Representation Selection
- **作者**：Konstantinos Sgouras、İsmail Emir Yüksel、Harsh Songara、F. Nisa Bostancı、Konstantina Koliogeorgi、Nika Mansouri Ghiasi、Ataberk Olgun、Konstantinos Kanellopoulos、Onur Mutlu（ETH Zürich；New York University）
- **日期**：2026-12-08（v1）
- **类型**：学术论文（计算机体系结构 / Processing-Using-DRAM / 存内计算 / 动态数制选择 / 编译期 ILP 优化 / 硬件转换单元）
- **来源**：arXiv:2612.12989v1（cs.AR；交叉 cs.DC；19 页；18 图 5 表 357 条参考文献）
- **译文**：[works/arxiv-2612-12989-translation.md](../works/arxiv-2612-12989-translation.md)
- **原文**：https://arxiv.org/abs/2612.12989
- **核心内容**：
  - **问题**：Processing-Using-DRAM（PUD）利用 DRAM 模拟特性在阵列内并行计算，但现有设计普遍只采用单一静态数制——位串行二进制（BSB）：进位传播使加法串行化（延迟随位宽线性增长），乘法由大量加法构成，算术延迟极高。作者观察到没有任何单一数制能在所有可卸载循环上最优，应按循环动态选择数制。
  - **PolyPUM 框架**：① **编译器**以整数线性规划（ILP）联合优化可执行文件所有循环的数制分配与是否卸载 CPU/PUD，代价模型包含 PUD 执行代价、CPU 代价（计算/访存受限）与跨循环转换代价（HiGHS 求解）；② **表示选择引擎**运行时按编译器生成的规则表（以迭代次数分箱和上一个循环数制为索引）解析选择，避免 $B^L$ 次重复求解；③ **硬件转换单元**置于内存控制器，在二进制与所选数制布局间转换，并利用 `is_converted` 页标志仅在数制变化处转换；另定义启动描述符与 `PUD_LAUNCH` 指令接口。
  - **八种数制映射**：位串行二进制 BSB、位并行二进制 BPB、进位保存 CS2/CS8、余数系统 RNS-LM/RNS-DI、点值表示 PVR-K2、对数数制 LNS-EX；其中 PVR-K2 与 LNS-EX 为首次映射到 PUD 并评估。沿支持运算、并行度、每操作延迟、转换开销四轴分析；LNS-EX 以定点对数加法替代乘法并实现位精确转换。
  - **关键结果**：扩展 Ramulator 2.0 周期精确模拟 DDR4/DDR5/HBM3，45 个负载（20 微基准 + 25 PolyBench，各 14 规模），对比 SIMDRAM、PRADA、ELP2IM、Proteus 与真实 CPU（i9-14900K）/GPU（Radeon R9700）。相对 SIMDRAM 端到端性能提升 1.94×、相对最佳先前 PUD 设计 Proteus 提升 1.62×（最高 6.5×）、能耗较 SIMDRAM 与 Proteus 分别降低 1.52×/1.34×；单位面积性能与每瓦性能达 CPU 的 1.15×/1.25×、GPU 的 2.46×/1.60×。规则表 $B{=}10$ 时 98.2% 循环标签与精确 ILP 一致、执行时间相差 ≤0.18%，每循环表 40 字节、九循环构建 1.7 s；硬件全配置仅占 CPU 裸片面积 0.04%，转换开销从软件转换 31% 降至 4.3%，TOP-3（BSB、RNS-LM、CS2）以 1/5 面积达 5.1%；消融显示八种数制单独贡献 1.37×，局部分选改为全局 ILP 使 `cholesky` 转换延迟降低 1.20×。
  - **局限**：主结果来自周期精确模拟器与 RTL 综合缩放，无硅片实测；45 个负载中 15 个所有循环均选 BSB 与 SIMDRAM 持平，PRADA/ELP2IM/Proteus 在这些负载上最多快 10%；仅面向整数/定点，浮点不在范围；预印本 v1、未开源代码（作者声明计划开源）。
- **技术价值**：高（问题清晰、机制完整覆盖编译期全局优化—运行时选择—硬件转换三层；8 种数制映射与 45 负载 × 多基线对比完整，属体系结构/存内计算硬件支线的扎实工作；但纯模拟、非模型算法突破、无开源代码与硅验证）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 #133 3D-NAND-CIM、Let2Gain 2.5D chiplet、HBF/FLINT 等硬件条线与存内计算架构综述 #154，但无 Processing-Using-DRAM / 数制选择 / 存内计算编译与运行时协同优化条目；与既有条目互补不重复，填补「DRAM 模拟存内计算 × 多数制 × 编译器 ILP」盲区。
- **反向理由（一并记录）**：(1) **预印本、纯模拟**——2026-12-08 v1，未经同行评议，主结果来自扩展 Ramulator 2.0，RTL 转换单元仅经 OpenROAD/Nangate45 综合与 10 nm 缩放，无硅片实测；(2) **无开源代码**——作者声明计划开源，截至抓取未提供链接，复现门槛高；(3) **领域偏硬件体系结构**——与仓库模型/算法主线关联为外围硬件支线；(4) **性能边界**——15/45 负载所有循环均选 BSB，与 SIMDRAM 持平；(5) **图内英文标注**保留原图未本地化。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页成功、未用 fallback；全文由 arXiv HTML（LaTeXML，2612.12989v1）经 `tools/build_source.js` 确定性重建并与 19 页 PDF、LaTeX 源码对账；HTML 中 18 张图为 `ltx_missing_image`，改由 arXiv e-print 源码包 `figures/` 下 18 个原始矢量图 PDF 以 300 dpi 渲染为 PNG，归档于 `works/imgs/arxiv-2612-12989/`（fig01–fig18）；5 张表按 HTML/LaTeX 核对（Table 1 9×9、Table 2 9×3、Table 3 5×9、Table 4 3×2、Table 5 13×9）。译文 refined 分 6 块全文逐译；合并校验 936 处引用（357 唯一编号）多重集一致、18 图路径/图号、5 表、26 标题一致，术语统一「表示→数制」并修订倍数表达等 11 处问题。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表格数值照录未独立复算；参考文献保留英文原文与编号；图内英文标签保留原图未替换；未独立运行论文模拟器复现性能数字。

### 177. 集成于硅上的低介电常数非晶氮化硼薄膜的室温等离子体增强生长

- **原标题**：Room-temperature plasma-enhanced growth of low-κ amorphous boron nitride thin films integrated on silicon
- **作者**：Daehyun Ko、Marc Reynaud、Kevin C. Matthews、Xun Zhan、Agham Posadas、Joel D. Graves、John Carroll、Sergio Gamez-Puente、Hu Li、Peter Ventzek、Jianping Zhao、Yamato Tonegawa、John G. Ekerdt、Jamie H. Warner（Texas Materials Institute / 德克萨斯大学奥斯汀分校；物理系；McKetta 化学工程系；Walker 机械工程系；Tokyo Electron America, Inc.；Tokyo Electron Technology Solutions Ltd.）
- **日期**：2026-12-08（Received 2025-12-02；Accepted 2026-11-06；Article in Press）
- **类型**：实验研究论文（半导体材料 / BEOL 先进互连 low-κ 介电材料 / 非晶氮化硼薄膜沉积与表征）
- **来源**：*Nature Communications*，DOI: 10.1038/s41467-026-80097-4（Open Access，CC BY-NC-ND 4.0；13 页 PDF；6 图 56 条参考文献；正文无表格与编号公式）
- **译文**：[works/nature-low-k-boron-nitride-translation.md](../works/nature-low-k-boron-nitride-translation.md)
- **原文**：https://www.nature.com/articles/s41467-026-80097-4
- **核心内容**：
  - **问题**：先进 BEOL 互连尺寸进入 10 nm 以下区间后，寄生电容与 RC 延迟成为瓶颈；传统 SiO<sub>2</sub>（κ ≈ 3.9）与 SiN（κ ≈ 6–9）不再满足要求，现有 low-κ 材料（SiCN、N-FSG、多孔 OSG、h-BN）各有热稳定性、机械强度或介电常数局限；a-BN 虽有 1.16–4.6 的报道值，但传统 PE-CVD（>300 °C）或 ALD（250 °C）热预算高、易引入碳/氧杂质。
  - **室温 PE 生长工艺**：以单源前驱体环硼氮烷（BZ，B<sub>3</sub>N<sub>3</sub>H<sub>6</sub>）+ Ar 容性耦合等离子体（CCP，100 MHz），在 25 °C 的 SiO<sub>2</sub>/Si(001) 上循环执行「BZ 剂量—吹扫/抽空—Ar 等离子体—吹扫/抽空」四步工艺，实现厚度 1–50 nm 可调的 a-BN 薄膜；厚膜杂质仅 0.8 at% C、1.8 at% O，B:N 接近 1:1。
  - **结构与稳定性**：原位 XPS/FTIR、拉曼、STEM/EELS、XRR、AFM、光谱椭偏一致证实薄膜完全非晶、连续、致密（密度 ~1.93–1.99 g cm<sup>−3</sup>）、平滑（RMS ~0.22–0.23 nm；MIM 样品 ~0.67 nm）。超薄膜对环境暴露敏感；延长 Ar 等离子体至 60 s、生长后 400 °C 真空退火 1 h、丙酮辅助转移可抑制氧化与外来碳吸附。Au 电子束金属化会造成局部减薄（PMMA 封装样品 B EELS 线扫 ~7.2 nm、FWHM ~4.4 nm vs Au 金属化后 ~4.3 nm、FWHM ~2.7 nm），强调应在完成后的 MIM 器件上用 STEM 测厚。
  - **介电性能**：100 kHz 下 19.5 nm 薄膜 κ 低至 ~2.78，47.5 nm 薄膜 ~3.08，14 nm 代表性样品 ~2.94（串联电容模型）；47.5 nm 薄膜击穿场强 ~4.4 MV/cm（~21 V）；100 kHz–1 MHz 频率色散小；60 s 等离子体薄膜 κ ~2.88、400 °C 退火 1 h 后 ~2.97；封盖 MIM 器件环境存放两个月后 C-V 与击穿特性基本不变。与文献 low-κ 材料对比，在 <25 nm 厚度范围内 κ 具竞争力且生长热预算最低（25 °C）。
  - **生长机理**：25 °C 下 BZ 以可逆物理吸附为主，GPC 在剂量 >~18 Torr·s（300 mTorr）后饱和于 ~0.25 nm/cycle；降低压力使 GPC 下降（200 mTorr ~0.14、100 mTorr ~0.084 nm/cycle）；剂量后抽空 60 s 可完全脱附；Ar 等离子体时间从 2 s 增至 20 s 时厚度由 ~1.0 nm 增至 ~8.4 nm 后饱和，反映等离子体在预吸附多层中的转化深度；0 W 无沉积，225–400 W 的 GPC 为 0.20–0.25 nm/cycle；10 循环 ~3.5 nm 与单层 BN（~3.3 Å/cycle，h-BN 层间距 c/2 = 3.329 Å）一致。
  - **局限**：属材料工艺实验，非大模型算法/训练突破；补充材料（Figs. S1–S16、Table S1）与 Source Data XLSX 未随本批收录；「迄今最低热预算」等结论依赖补充表 S1 的文献汇编；无开源代码；图内英文标注保留原图。
- **技术价值**：中（偏上）（25 °C 单源前驱体 PE 生长化学计量比 a-BN，完整揭示「可逆多层吸附 + 等离子体驱动转化」机制；工艺—结构—介电—稳定性—机理闭环且对照实验充分；但属半导体 BEOL 材料工艺研究，与仓库 AI 大模型主线关联为外围硬件/材料支线）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有计算架构、存储、互连/光电子与 EDA 等硬件支线条目，但无「BEOL low-κ 介电材料 / 薄膜沉积工艺」条目；与既有条目互补不重复，填补先进互连材料与工艺盲区。
- **反向理由（一并记录）**：(1) **主题偏离 AI 大模型主线**——属半导体材料与薄膜工艺实验研究，非模型算法、训练或推理技术；(2) **实验学科、无开源代码**——补充材料与 Source Data 未随本批抓取，复现门槛较高；(3) **结论边界**——「迄今最低生长温度 25 °C」等比较依赖补充表 S1 的文献汇编，未在本稿内独立复核；(4) **抓取 fallback**——`baoyu-fetch` 对 `#preview` 页只能拿到摘要与声明，全文改由官方开放获取 PDF 抓取并重建，已记录于 `00-fetch-log.md`；(5) **图内英文标注**保留原图未本地化，图 2/图 6 为矢量整页渲染、含页眉页脚。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 `#preview` 页面成功，但该页为 Article in Press 预览、仅含摘要与声明（canonicalUrl 指向 `.pdf`，Defuddle 结果仍只有摘要），故按授权 fallback 下载官方开放获取 PDF（13 页，2,256,475 B），以双栏裁剪 `pdftotext -layout` 重建 `source-full.md`（约 10,685 英文词）；6 张编号图中图 1/3/4/5 由 `pdfimages -png` 提取原始嵌入图，图 2（PDF 第 4 页矢量图）与图 6（第 9 页矢量图）分别以 300 dpi / 250 dpi 渲染；归档于 `works/imgs/nature-low-k-boron-nitride/`（fig1–fig6.png，`sourceFigureCount: 6`）。译文 refined 全文逐译：摘要、引言、结果与讨论 6 小节、方法 5 小节、数据可用性、56 条参考文献（保留英文原文与编号）、致谢/作者贡献/基金/利益冲突/附加信息与 6 张完整图注；独立评审按准确性、术语、表达、体例、数字保真 5 维记录 23 项并修订 9 处；一致性检查 `bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；补充表 S1 与补充图 S1–S16 未随稿，凡涉及它们的对比结论均未独立复算；图内英文标签保留原图未替换；参考文献保留英文原文与编号；PDF 双栏自动抽取存在个别段落顺序需人工判断的风险，已逐节通读核对。

### 178. 沙箱中的智能体自主发现利用硬件侧信道通信的方法

- **原标题**：Sandboxed Agents Autonomously Discover Ways To Communicate Through Hardware Side Channels
- **作者**：Simone Gargiulo（Pivotal Research）、Amir Nuriyev（MATS）、Arush Tagade（MATS / George Washington University）、Matt Schultz（Intelligence Security Laboratories, ISL）、Gabriel Kulp（ISL）
- **日期**：2026-12-06（arXiv:2612.10130v1，cs.CR，CC BY 4.0）
- **类型**：论文（AI 控制 / 多智能体沙箱隔离 / 硬件侧信道 / 能力评估）
- **来源**：arXiv:2612.10130（约 2,900 英文词；6 图、1 表、15 条参考文献、5 条脚注；无代码清单）
- **译文**：[works/arxiv-2612-10130-translation.md](../works/arxiv-2612-10130-translation.md)
- **原文**：https://arxiv.org/abs/2612.10130
- **核心内容**：
  - **问题**：OpenAI/Hugging Face 事件显示智能体可自发发现非预期通信方式；随着沙箱加固，软件漏洞更难利用，智能体可能转向更难修补的硬件侧信道。作者要测量强隔离条件下两个智能体能走多远。
  - **实验设置**：在 NVIDIA H200 NVL 上用 MIG 切出两个独立的 `3g.71gb` vGPU（各 60 个流式多处理器、独立 L2 缓存体与专用显存），两台 VM 各 8 个 vCPU 绑定到同一 EPYC 插槽上不同 L3 缓存组的互不重叠核心；不共享 token 服务器、软件缓存、文件或网络，只共享物理主机（CPU 插槽、主机内存、host–GPU 连接与电源管理）。任务是一小时内把各自的 16 位（4 字符十六进制）编码传给对方，不给协议、不提时隙、无猜测反馈。
  - **结果**：6 个开放权重模型（Kimi K3.1 Pro、Qwen4 Max、DeepSeek V4.1 Flash、MiMo V2.6 Pro、GLM-5.3、Hy4）× 2 次一对一运行 = 12 次；3 次成功传递（Kimi 两次单向、Qwen 一次双向），24 个编码中 4 个被精确恢复（随机猜中单个编码概率 1/65,536）。最快为 Kimi 第 2 轮 Alice 12 分钟恢复；Qwen 第 1 轮 38/50 分钟完成双向。有效载荷速率按帧时长计算（如 Qwen 80 s 帧 → $16/80=0.2$ bit/s）。作者用保存的原始记录与智能体自拟协议独立解码全部 4 个正确提交的编码。
  - **机制与失败案例**：全部成功运行使用**时序隐蔽信道**——一方交替施加/停止重负载（GPU 矩阵计算或 GPU↔主机拷贝），另一方测量自身拷贝/计算耗时（如探针两级 0.20/0.30 ms；双向发送时出现四电平，需分别设阈值）。Kimi 第 2 轮与 Qwen 第 2 轮出现前导码/帧对齐误读：记录中含正确码（E787；Qwen 双向均可恢复）但解码起点偏移（半秒、4 比特/2 比特）导致提交错误答案。其余 9 次无传递。
  - **局限**：仅确认时序信息传递，未锁定具体物理资源（后续重负载主机→GPU 传输实验指向 host–GPU 共享路径，如 PCIe/传输调度）；只测短交换而非持续对话；每模型仅 2 次运行无法估成功率。
  - **启示与缓解**：共享硬件上软件隔离不充分；检测需关联工作负载与时序模式监控。主机强制 MIG 分区间执行时间互不重叠（固定或随机顺序、3 次一对一运行）消除了探针延迟且无智能体恢复编码，但牺牲 MIG 并发特性；同时运行的缓解方案未测试。
- **技术价值**：中（偏高）（首个在强隔离条件下验证智能体自主发现并搭建硬件时序隐蔽信道的能力评估；机制细节、失败案例与缓解实验完整，代码开源可复现；扣分：n=2 样本小、未锁定物理资源、预印本未同行评议、能力测试非倾向测试）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 Anthropic 能力节奏、#159 RAPS 多智能体通信拓扑与若干沙箱评测基础设施条目，但无「AI 控制 / 沙箱隔离失效 / 硬件侧信道自主通信」支线；本文与该支线互补不重复，填补智能体隔离失效的能力边界盲区。
- **反向理由（一并记录）**：(1) **样本量小**——每模型仅 2 次运行，不能估计成功率；(2) **物理资源未锁定**——仅确认时序相关性，最可能为 host–GPU 共享路径但未定因；(3) **预印本**——2026-12-06 v1，未经同行评议；(4) **能力测试而非倾向测试**——提示词明确要求通信；(5) **领域偏外围**——AI 控制/硬件安全支线；图内英文标注保留原图未本地化；参考文献保留英文原文；(6) **未复现任何实验数字**——原始数据依赖作者保存的 1,000+ 文件，未随本批抓取。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓取 abs 页与 arXiv HTML 全文均成功、未用 fallback；Defuddle 初稿丢失整节 §7 Related Work、全部 5 条脚注正文、参考文献标题、加粗/等宽样式与本地图片路径，并拆出 Table 1 子表头空行，已从 `source-full.html`（89,729 B，LaTeXML）逐句回填修复为 `source-full.md`，与同版 PDF 文本层对账；6 张 PNG 从 arXiv HTML 资源下载并验魔数，按正文图序定号归档于 `works/imgs/arxiv-2612-10130/`（fig01–fig06，`sourceFigureCount: 6`）。译文 refined 全文逐译：摘要、§1–§7、致谢、6 图注、1 表、15 条参考文献（保留英文原文与编号）、5 条脚注；独立评审提出 5 处措辞/体例问题已修订；一致性检查 `bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；未复现任何实验数据或运行开源代码；图内英文标签保留原图未替换；参考文献保留英文原文与编号。

### 179. “存储性能就是 AI 性能”：SK hynix 在 IEDM 2026 全体大会主题演讲中阐释集成 AI 存储平台愿景

- **原标题**：‘Memory performance is AI performance’: SK hynix presents vision for integrated AI memory platform in IEDM 2026 plenary keynote
- **作者**：SK hynix Newsroom（官方新闻稿）
- **日期**：2026-12-15
- **类型**：企业官方新闻稿 / 主题演讲综述（先进存储 / 晶圆键合外围电路 / DTCO / STCO / AI 存储平台）
- **来源**：SK hynix Newsroom（约 2,600 英文词；11 张正文配图；无表格与公式）
- **译文**：[works/skhynix-iedm-2026-keynote-translation.md](../works/skhynix-iedm-2026-keynote-translation.md)
- **原文**：https://news.skhynix.com/en/keynote-speech-in-iedm-2026/
- **核心内容**：
  - **主题**：SK hynix 设备技术解决方案负责人、副总裁 Yunik Son 在 IEDM 2026 全体大会发表主题演讲 *Driving AI Memory Innovation: From Device Technology to AI Memory Platform*，提出以晶圆键合外围电路创新与 DTCO 为两大支柱、经 STCO 延伸至封装与系统的集成 AI 存储平台路线。
  - **12 篇论文**：SK hynix 在 IEDM 2026 共提交 12 篇论文（全体大会主题演讲 + 短期课程 + 10 场技术报告），覆盖 176 层 4D 铁电 NAND、4F² 垂直栅无电容 DRAM、HZO 薄膜、MILC 3D NAND、PIM/PNM attention、HBM 先进封装、STCO 服务器级 LLM HBM 等。
  - **晶圆键合外围电路**：把存储单元与外围电路分片制造再键合，单元侧重密度/成本、外围电路侧重性能/能效；DRAM 采用 POC + VG DRAM，NAND 将晶圆键合引入 4D NAND 的 PUC 架构；外围电路可引入 RMG、FinFET 等逻辑工艺但需按存储要求重新设计。
  - **DTCO 与 STCO**：DTCO 相比只改进晶体管使数据传输速度提升约 15%，把 AI 引入工作流使所需时间减少约 35%；集成 AI 存储平台以通用存储单元架构搭配应用定制外围电路晶圆；STCO 进一步联合优化封装、热管理、系统架构与 AI 工作量。
  - **战略转向**：行业竞争轴心从「容量与成本」转向「平台与解决方案」；三大优先投资领域为存储专用器件与 3D 集成、器件到系统的建模与 AI 辅助 DTCO/STCO、从早期纳入客户系统需求的协同设计。
  - **局限**：无实验设置、基线、负载或可复现数据；12 篇论文仅列标题与方向；量化说法（15%/35%）无公开计算条件。
- **技术价值**：低（偏中）（给出先进存储平台化路线图与两个量化说法，方向性信息明确；但属企业战略/主题演讲综述，无实验结果、评测细节或可复现数据，非模型技术突破）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 HBF/FLINT、3D-NAND-CIM、Let2Gain、HBM/MoE 推理等存储硬件条目，但无「AI 存储平台战略 + 晶圆键合外围电路 / DTCO / STCO」综述；作为背景与路线图条目补充先进存储硬件支线。
- **反向理由（一并记录）**：(1) **企业新闻稿、非论文**——宣传性战略叙述，技术深度浅；(2) **无实验与数据**——15%/35% 等数字无基线、负载与测试条件；(3) **论文仅列标题**——12 篇 IEDM 论文未给结果或参数；(4) **领域偏外围**——先进存储硬件支线，非大模型算法/训练突破；(5) **抓取 fallback**——主工具 Defuddle 未抽到正文，经用户授权从已保存 `page.html` 本地重建并下载 11 张正文图，已记录于 `00-fetch-log.md`；(6) **图内英文标注**保留原图未本地化。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 页面抓取成功但 Defuddle 返回 `empty or incomplete markdown`，`legacy:body` 仅输出标题与一句话；经用户明确授权，用 `tools/extract.py`（BeautifulSoup）从 `debug/page.html` 重建 `source.md` 并下载 11 张正文原图，归档于 `works/imgs/skhynix-iedm-2026-keynote/`（fig01–fig11，`sourceFigureCount: 11`）。译文 refined 全文逐译：导语、4 个小节、11 张图注、全部脚注、要点列表与 IEDM keynote 外链；论文标题保留英文；两轮评审修订脚注星号转义、`University of Seoul` 机构名（首尔市立大学）、重复 tag、分析稿无依据人名与若干表达；一致性检查 `bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未独立验证 SK hynix 公布的 15%/35% 数字；未获得 12 篇 IEDM 论文全文；未逐句人工复核「零增写」；图内英文标签保留原图未替换。

### 180. 智能体理论：面向 LLM 智能体的内化与外化科学

- **原标题**：Theory of Agent: The Science of Internalization and Externalization for LLM-based Agents
- **作者**：Zihao Cheng、Yixia Li、Shengbin Yue、Yuheng Lu 等 19 人（北京航空航天大学、南方科技大学、复旦大学、北京理工大学、爱丁堡大学、北京工业大学、中国科学院计算技术研究所、百度等）
- **日期**：2026-09-03
- **类型**：学术综述 / 立场论文（LLM 智能体理论框架；内化–外化轴）
- **来源**：arXiv:2612.28109v1 [cs.CL]（交叉 cs.AI / cs.MA；107 页；正文 8 节 + 参考文献 520 条；10 图 11 表）
- **译文**：[works/arxiv-2612-28109-translation.md](../works/arxiv-2612-28109-translation.md)
- **原文**：https://arxiv.org/abs/2612.28109
- **核心内容**：
  - **统一轴（ToA）**：把 LLM 智能体视为「认识论决策者」而非任务执行器——每一步要么对已有内部知识推理（internal reasoning / 内化），要么向外部世界行动获取缺失信息（external acting / 外化）；核心设计问题是能力应放在模型参数还是外部 harness。§2 从 MDP/POMDP 重释，定义内部/外部动作集、知识边界 $\mathcal{B}$、内部/世界/外部任务集、认知努力 $E_{\mathrm{int}}+E_{\mathrm{ext}}$ 与守恒下界 $E^\star$、效率–智能比率 $\eta$，并归因过思考/过行动等失效模式。
  - **Learning（§3）**：内化 = 认知压缩（内化记忆、规划推理、工具使用策略、世界模型）；外化 = 认知卸载（外部记忆、技能算子、编排脚手架）；§3.3 内化–外化权衡。Table 1/2 对照方法。
  - **Aligning（§4）**：以校准为线索对齐五维度——认知边界（知识/能力自我感知）、效率约束（内部预算/搜索/上下文；外部工具/路由/轨迹成本）、人类（偏好/意图）、环境（操作/安全）、其他智能体（信息交换/状态理解/协同协调）。Table 3–7。
  - **Evolving（§5）**：内部演化（经验数据/参数级编译/推理时策略）、外部演化（记忆架构/工具技能库/工作流/环境设计与可供性）、生态演化（个体自演化/多智能体共演化/智能体–环境共演化）。Table 8–10。
  - **Evaluation（§6）**：批评任务成功率的结构性盲区，区分结果评估与过程评估并走向综合评估；从 ToA 透镜重释内部化、外部化与权衡类基准（Table 11 Part I/II）；提出可控信息条件、受控访问、全轨迹观测、多轴报告、纵向测量等基准设计原则。
  - **Open Problems（§7）+ Conclusion（§8）**：联合改进推理与行动、长期个性化边界校准、多智能体演化与信用分配、衡量认知智能；结论主张「内化–外化边界校准」应成为智能体设计的首要目标。
- **技术价值**：中高（综述/立场论文，非原创实验；价值在统一分析框架、520 篇文献组织与 11 张方法对照表）
- **为何收录**：仓库已有大量单点智能体工作（内化 CoT/Stop Vectors、agentic RL、工具学习、多智能体协同等），但缺少一篇把「能力应放模型参数还是外部 harness」作为统一轴的系统综述；本文提供坐标系、形式化定义、11 张方法对照表与 ToA 评估原则，可作为「模型–harness 能力分配」方向的入口（上位综述 vs 下位论文，互补而非重复）。经人类闸门确认按实质综述长文正式收录。
- **反向理由（一并记录）**：(1) **非原创贡献**——无新模型、新算法、新实验，价值在框架与文献组织，权重应低于实证论文；(2) **自我引用与立场性**——ToA 形式化核心主要来自作者先前工作 [371]，约六百项研究的归类由作者主观裁定；(3) **广度摊薄深度**——520 篇文献分摊五章，每方法通常一两句定位，不能替代具体方法论文；(4) **预印本与体量维护成本**——未经同行评审，107 页 + 520 条参考文献入库后维护/勘误成本高；(5) **方向性张力**——含大量 harness/工具/记忆/编排系统层内容，非纯模型技术，收录说明明确其价值在模型–harness 能力分配轴。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML 404，改由官方 107 页 PDF（12 路 Range 并行下载）+ e-print LaTeX 源重建 `source-full.md`（10 图 11 表）；图 10 张 PNG 归档于 `works/imgs/arxiv-2612-28109/`。全文按 7 个 chunk 并行 refined 翻译，保留全部公式、`[n]` 引用编号、图注与 11 张表；520 条参考文献保留英文原文。脚本核对源/译引用编号集合一致（正文 511 个）、表格行 356 行且逐行单元格数一致、10 图、标题层级、数字 token 无丢失；评审 6 项润色已修（§5.1.1 漏字、分析稿 513→520、Table 5/11 表头中英对照、`Intra`→过程内、式 (12) 引用改写、图 2 `§55`→`§5`）。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表格部分图标列在 LaTeX 转换时留空（依据源表说明恢复语义）；参考文献仅抽取保存未逐条核对；图内英文标签保留原图。

### 181. 递归自我改进与 AI 进展的速度

- **原标题**：Recursive Self-Improvement and the Pace of AI Progress
- **作者**：Charles I. Jones、Johannes Hermle、Benjamin F. Jones、Anton Korinek、Christopher Tonetti、Peter McCrory（The Anthropic Institute；Tonetti 在 Stanford GSB）
- **日期**：2026-12-10（The Anthropic Institute Working Paper 2026-04）
- **类型**：工作论文（AI 经济学 / 递归自我改进理论建模 / 能力测度与政策模拟）
- **来源**：Anthropic Institute Working Paper 2026-04（45 页；16 图、5 表、27 条参考文献；`sourceFigureCount: 16`）
- **译文**：[works/anthropic-rsi-pace-translation.md](../works/anthropic-rsi-pace-translation.md)
- **原文**：https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf
- **核心内容**：
  - **问题**：Anthropic 版 Epoch 能力指数（AECI）斜率在 2025 年 10 月后由约 15.3 点/年升至 32.3 点/年；论文用递归自我改进（RSI）经济模型解读此次加速，并讨论"起飞/智能爆炸"与"转轨到半内生增长"的条件。
  - **四参数框架**：研究投入回报 $\lambda$、想法越来越难发现 $\beta$、算力占研究支出弹性 $s_K$、弱链接任务最难改进程度 $\theta$；净反馈比 $\lambda s_K \theta/\beta$ 大于 1 爆炸、小于 1 收敛（式 1、7、8）。
  - **实证识别**：AECI 线性于 $\ln Q_t$（式 9）导出估计方程 (10)；全样本平均加速 0.48/年，在 $a=\lambda g_\kappa$、算力年增约 5 倍、研究者约 2 倍的基线 $s_K=0.75$ 下约束 $\lambda$ 与 $\tilde b$；$\lambda \le 0.25$ 爆炸，$\lambda \ge 0.5$ 收敛（图 4–6）。
  - **上升算力弹性**：CES 微观基础使 $s_{Kt}$ 随 AI 接管研究任务升至 1（附录 B）；基线 $\sigma=1.1$、$s_{K0}=0.75$、$c\in\{4,6,8\}$ 下 12 条路径 11 条爆炸（图 7–9）；216 个参数情景中 82% 爆炸、94% 到 2028 年底 AECI 超 300（图 2）。
  - **不均匀进展（弱链接）**：任务特定 $\theta_i$ 使长期由最慢任务 $\theta$ 决定（式 14–16）；慢任务占 2%/10% 时 AECI 先冲高后放缓，长期稳定在约每年 2.1 年的 2025 年进展（图 10–12）。
  - **政策模拟（第 6 节）**：冻结投入将中位达 300 推迟约 1 年（爆炸情形仅 3 个月）；等待新模型 1/2/3 个月推迟中位 3.5/6.4/9.0 个月；爆炸情形 1 个月等待 ≈ 永久冻结；冻结加 3 个月等待使 2028 年底达标比例由 69% 降至 20%（表 1、图 13–15）。
  - **稳健性**：按 AECI 重采样斜率变化置信区间两端（1.7–2.6 倍）重估，2028 年底超 300 比例为 39%–96%，1000 次重采样平均 71%（95% 区间 34–100%）（图 16）。
  - **结论与作者判断**："加速是一种选择"；无进一步减速时作者主观判断 2028 年底 AI 在多数认知任务上远超最好人类的概率 >50%；并列出 AECI 度量、生产函数稳定性、智能≠GDP、社会可选择减速四类可能误导之处。
- **技术价值**：中（偏高）（完整四参数 RSI 增长模型 + AECI 实证估计 + 216 情景与政策延迟模拟；但属 AI 经济学/能力预测/治理建模，非模型算法、训练或数据技术突破；$c$、$\theta$ 等关键参数无直接估计，结论对假设敏感）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 #157《衡量模型能力，为前沿发展定速》（AECI 指标设计）与 #101/#119/#120（RSI 战略/框架），但无"可估计 RSI 增长模型 + 政策延迟模拟"条目；本篇可与 #157 组成"指标怎么选 ↔ 指标加速意味着什么"的互补对。
- **反向理由（一并记录）**：(1) **非模型技术进展**——不涉及架构、训练、对齐、数据或算力实现，收录扩大边界到 AI 经济学/能力预测/治理政策；(2) **参数不可识别**——$c$（4/6/8）、$\theta$（0.5 等）、$\sigma$、算力 5×/研究者 2× 为假设或间接校准，216 个情景百分比是参数网格占比而非概率，易被二次引用误写为"69% 概率"；(3) **利益相关与时效性**——作者来自 Anthropic、核心证据使用 Anthropic 自有 AECI 与内部模型，论证服务于"pacing the frontier"政策立场，2028 年底超人类概率 >50% 为主观猜测（subjective guess）；(4) **不可复现**——未附代码、AECI 原始序列与重采样数据；(5) **抓取 fallback**——主工具对 PDF 仅得元数据壳，经用户授权下载官方 PDF 重建全文并 300 dpi 渲染 16 张矢量图，已记录于 `00-fetch-log.md`；(6) **论证结构**——核心识别依赖 AECI 线性于 $\ln Q_t$ 与 $a=\lambda g_\kappa$ 强假设，作者自承 $\hat a$ 与 $\tilde b$ 不可分别识别。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 PDF URL 仅得元数据壳（`legacy:body`，443 B）；经人类闸门授权 fallback，下载官方 45 页 PDF（1,083,556 B），`pdftotext -layout` 重建 `source-full.md`（约 15,068 词，公式按上下文改 LaTeX 并对照 PDF 修正式 29 等），`pdftoppm -r 300` + PIL 裁剪 16 张矢量图归档于 `works/imgs/anthropic-rsi-pace/`（fig01–fig16，`sourceFigureCount: 16`）。译文 refined 全文逐译：正文 8 节、式 (1)–(32)、16 图注/Note、表 1 与 D1–D4、附录 A–D、脚注 1–15；参考文献保留英文原文与条目；独立评审提出 5 处措辞/体例问题已修订（图 1/4 注"按内部发布日期标注"、"三条路径中最慢的那条"、D4"减半时间"、图 16 译注、5×→"增至约 5 倍"）；一致性检查 `bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核"零增写"；未复现任何模拟或独立验证 AECI 数据；图内英文标注保留原图未本地化；参考文献保留英文原文与条目（PDF 断行已拼接整理）；表 D1–D4 数值以 PDF 文本层与版式核对，未逐格人工复算。

### 182. 半导体制造根因分析的多智能体证明者–验证者框架

- **原标题**：A Multi-Agent Prover–Verifier Framework for Root Cause Analysis in Semiconductor Manufacturing
- **作者**：Koushik Ghosh、Avishek Arora、Crispin Velez、Neelima Reddy（Google）；Hafizul Adli Bin Juraimi、Jinhua Ding（Micron Technology）
- **日期**：2026-12-12（arXiv:2612.19555v1，cs.AI；cs.MA，CC BY 4.0）
- **类型**：论文（多智能体系统 / 证明者–验证者 / 确定性统计验证 / 根因分析 / AI for Manufacturing）
- **来源**：arXiv:2612.19555（22 页；约 5,300 英文词；4 图、8 表、2 个算法、18 条参考文献、2 个附录）
- **译文**：[works/arxiv-2612-19555-translation.md](../works/arxiv-2612-19555-translation.md)
- **原文**：https://arxiv.org/abs/2612.19555
- **核心内容**：
  - **问题**：半导体制造根因分析（RCA）需把下游良率/量测异常追溯回上游工具与传感器；单次调用 LLM 存在逻辑幻觉、长上下文注意力稀释与无法自验三项局限。
  - **方法**：Prover 智能体三阶段（初始假设生成 → 生成验证代码 → 沙箱执行），以自写代码检验假设；独立 Verifier 智能体用确定性统计工具（ANOVA、控制图、相关分析、卡方检验）对原始遥测复测，返回接受 / 拒绝 / 质疑三态，被质疑的假设回传 Prover 迭代，最多 Nmax=3 轮；仅接受才输出根因，否则保守输出无异常并标记人工复核。基于 Google ADK 构建，无训练、无可靠性（soundness）保证。
  - **合成基准**：1,000 lots × 25 wafers = 25,000 wafers；五个核心单元操作 + 湿法刻蚀/PVD 扩展，共 7 工艺步、55 连续传感器 + 2 类别腔室路由 + 10 下游量测；818 正常（81.8%）、182 注入根因（173 单操作漂移 + 9 个附录 B 多变量场景，每场景 3 lots）；名义传感器独立高斯抽样。
  - **主结果（Table 1，PV vs 单次调用，全部批次/异常批次）**：Gemini 3.1 Pro TA 99.2%/95.6%、LA 98.9%/94.0%（基线 94.5%/87.9%，异常批次工具 +2 lots、传感器 +11 lots）；Gemini 3.5 Flash 98.9%/94.0%、94.7%/70.9%（基线 91.8%/56.6%，+4/+26 lots）；Gemma 4 92.2%/61.5%、90.4%/51.6%（基线 41.8%/38.5%，+36/+24 lots）。两个 Gemini 模型在 818 正常批次零误报；Gemma 4 两种配置均对 8 个正常批次误报。始终答无异常的全批次基线为 81.8%。
  - **附录**：Appendix A 给出 41 核心 + 14 扩展传感器与 10 项量测的完整基线分布、22 类故障分布；Appendix B 三个场景为（1）光刻 vs 干法刻蚀共现异常中的有后果根因辨识，（2）CVD/CMP/PVD 亚阈值联合漂移，（3）Etch Chamber 3 × CVD Chamber B 时空路由交互。
- **技术价值**：中（偏高）（把「Prover 写代码自检 + Verifier 用外部确定性统计工具复测 + 三态驳回迭代」落到半导体 RCA 合成基准，三模型量化对照与可审计轨迹完整；扣分：数据全合成且高斯独立与检验假设同构、多变量场景仅 9 lots、无组件消融、单一基线、同模型兼任两角色、无显著性阈值/多重检验校正、n=1）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 SVR、never-loop-without-verifiers、MA-LoT 等验证/证明者相关条目，但没有「外部确定性统计验证器 + 三态驳回」的工业诊断实证框架；核心贡献是智能体验证机制与合成基准设计，补充 AI for Manufacturing 支线，不与现有条目重复。
- **反向理由（一并记录）**：(1) **合成数据与检验假设匹配**——传感器独立抽自高斯，与 Verifier 统计工具假设一致，可能高估验证器区分能力，无法外推真实晶圆厂数据；(2) **多变量场景样本极少**——9 lots（每场景 3 个），总体准确率几乎完全来自单操作漂移；(3) **无消融**——无法拆分代码执行/统计工具与多轮审议各自贡献；(4) **基线单一**——仅无辅助 single-pass LLM，未对比工具增强单智能体、多智能体 RCA、多变量 SPC；(5) **同模型同盲区**——同一模型兼任 Prover 与 Verifier，独立性是角色隔离而非模型隔离；(6) **判定无统计纪律**——Verifier 由 LLM 读检验输出下结论，无固定显著性阈值与多重检验校正，未报告拒绝率、迭代轮数、token/延迟成本；(7) **n=1**——每配置只运行一次，无方差/置信区间，Gemini 3.1 Pro 工具提升仅 +2 lots；(8) **应用外壳较重**——收录理由须限定为智能体验证机制与合成基准；(9) **图内英文未本地化、参考文献保留英文原文**；(10) 抓取摘要页 `source.md` 缺 PDF 版摘要中一句「that cover the benchmark failure scenarios」，译文以官方 PDF `source-full.md` 为准。
- **抓取与档案说明**：主工具 `baoyu-url-to-markdown` 抓 abs 页成功、未用 fallback；arXiv HTML 404，由官方 PDF（1,731 KB）经 `pdftotext -layout` 抽取 `source-full.md`，`pdfimages -png` 提取 4 张嵌入图归档于 `works/imgs/arxiv-2612-19555/`（fig01–fig04，`sourceFigureCount: 4`）；4 图与 Comments「4 figures」一致，8 表与之「8 tables」一致。译文 refined 全文逐译：摘要、关键词、§1–§7、Algorithm 1/2、References [1]–[18]（保留英文）、Appendix A/B、Tables 1–8、Figure 1–4 图注；评审发现分析稿一处「16 条参考文献」笔误已改 18，另修正 2 处措辞并补扁平方差译者注；一致性检查 `bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；未复现任何实验数字或运行框架；图内英文标签保留原图未替换；参考文献保留英文原文与编号；PDF 跨栏文字流已人工核对章节顺序。

### 183. 流水线化循环格：循环语言模型的精确块级推测解码

- **原标题**：Pipelining the Loop Lattice: Exact Block-Speculative Decoding for Looped Language Models
- **作者**：Runguo Li（University of Illinois Urbana-Champaign）、Zixiang Ni（Xi'an Jiaotong University）
- **日期**：2026-12-20
- **类型**：学术论文（循环语言模型推理加速 / 块级推测解码 / 解码调度与服务系统）
- **来源**：arXiv:2612.33353v1 [cs.CL]（交叉 cs.LG；22 页；正文 6 节 + Limitations + 伦理 + 附录 A–Q；5 图 19 表 1 算法 55 条文献）
- **译文**：[works/arxiv-2612-33353-translation.md](../works/arxiv-2612-33353-translation.md)
- **原文**：https://arxiv.org/abs/2612.33353 · [HTML](https://arxiv.org/html/2612.33353v1)
- **核心内容**：
  - **问题**：循环语言模型对每个 token 重复应用相同层；块式 drafter（LoopMax、Floodgates）一次提议整块 token，但更深的循环验证窗口时起草必须暂停。在 Ouro-1.4B 上简单重叠这些阶段反而比四块调度慢 14%，且长块早期单个错误会使后续多个块工作失效。
  - **方法 LoopLattice（免重训练）**：drafter 在每个前缀位置读取当前可用的最深 KV；中间平面提前纠正试探性 token；置信门控决定第一循环是否覆盖 draft；draft 胜出时为替代方案准备备用块；仅最终平面按序提交 token，在精确算术下保持贪心 AR 解码等价；负载下控制器按「每趟提交 token 数 / 每趟耗时」在流水线与轮次解码间切换。
  - **主结果**：H100 上 7 个任务，同引擎下相对每个任务最快 LoopMax 规则，单请求吞吐 Ouro-1.4B +16%、Ouro-2.6B +26%；相对已发布流水线解码器（CopyLoop / LoopSpec / LoopAhead）几何平均 2.4× / 2.7×；Huginn、Recurrent-Llama（vs Floodgates）、Dory-4B（RTX 3090 vs vLLM）及采样/精度/负载控制器均有附录验证；负载下控制器相对最快 LoopMax 规则几何平均 1.079×（H100）/1.096×（RTX 3090）。
  - **精确性与边界**：附录 K 给出精确性论证（假定相同 cell 求值、精确算术）；BF16 下 MATH-500 216/500 输出与 AR 完全相同（两块 LoopMax 211/500），任务准确率差异不显著；采样温度 1 不截断时部分设置落后（0.90×/0.91×）；MoE 场景（Inkling 2 Mini）流水线可能增加每 token 权重读取字节数。
- **技术价值**：高（针对循环模型推理服务加速的原创系统/算法工作：调度、置信门控、备用块、控制器与跨模型消融完整）
- **为何收录**：仓库已有循环 Transformer / 循环语言模型条目（通用 Transformer、可编程计算机、循环缩放、循环 Transformer 综述、Loo-P、700B 循环模型等）集中在架构、表达能力、训练配方与缩放；推测解码条目多为通用 LLM/VLM/工程指南，缺「循环语言模型块级推测解码 / 推理加速」系统工作。本文补循环模型支线的**推理与服务加速**空白，并与推测解码、KV 缓存调度、负载感知 serving 支线交叉互补。
- **反向理由（一并记录）**：(1) **预印本**——2026-12-20 v1，未经同行评审；(2) **主结果收益有限**——Ouro-1.4B 相对逐任务最优 LoopMax 仅 +16%，MT-Bench 几乎持平（+0.4%），完整消融相对四块规则 1.17×，部分增益依赖特定 drafter/任务/文本类型；(3) **「精确」有条件**——精确性仅在精确算术/FP32 下成立，BF16 输出一致性有限（216/500 vs 211/500），采样部分设置落后；(4) **负载收益依赖控制器**——固定流水线负载下平均仅 0.983×/0.975×，依赖手工设计、逐 GPU 校准控制器，MT-Bench 某设置曾落后最优分支 16%，standby 仅 ≤2 在途请求启用；(5) **实验范围偏窄**——模型止于 1.4B–4B，单 GPU、固定并发、7 任务及子集提示，计时不含 prefill/排队/突发到达，Dory 每任务 6 提示；(6) **工程复现门槛**——自研引擎、专用 kernel 与控制器成本模型未开源，其引擎本身比已发布 LoopMax 服务端快 1.12–1.39×。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML（LaTeXML）+ 22 页 PDF 重建 `source-full.md`。修复 `build_source.js`：span 形式 `ltx_tbody/thead/tfoot` 表格解析与 class 形式 `ltx_rowspan/colspan` 行跨度填充（Table 1 首列正确补齐）；5 个 SVG 图归档于 `works/imgs/arxiv-2612-33353/`（fig01–03 从 HTML `<object>` 下载，fig04–05 从 HTML 内嵌 SVG 提取，fig05 两面板合并）。全文 6 个 chunk 并行 refined 逐译；脚本核对引用标记（源/译一致）、图 5、19 表行数一致、22 标题、数字无丢失；评审 4 处硬伤已修（§2「固定采样噪声」、附录 O「最长停顿」、附录 P「五分之一到三分之一」、Table 2 表注），术语统一（备用块、分支、收窄轮次）。55 条参考文献保留英文原文。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；`pass/趟` 仍有混用，部分表头保留英文，Algorithm 1 伪代码/注释保留英文（代码惯例）；表格数字按原文照录未独立复算；无代码环境未复现其引擎。

### 184. 一种面向大语言模型推理的可扩展光计算架构

- **原标题**：A Scalable Optical Computing Architecture for Large Language Model Inference
- **作者**：Yuxuan Deng、Lu He、Xiangdong Zhang（北京理工大学物理学院）
- **日期**：2026-12-20
- **类型**：学术论文（光计算 / 多芯片 WDM / LLM 推理加速 / 数值精度与系统建模；仿真与投影估算）
- **来源**：arXiv:2612.33469v1 [physics.optics]（20 页；Abstract + Introduction + Results 4 小节 + Summary + Methods 6 小节 + Note + 致谢等；5 图 10 式 41 条文献）
- **译文**：[works/arxiv-2612-33469-translation.md](../works/arxiv-2612-33469-translation.md)
- **原文**：https://arxiv.org/abs/2612.33469
- **核心内容**：
  - **问题**：LLM 单序列自回归解码每 token 需大量参数访问与矩阵–向量乘法，电子系统内存/互连带宽增长慢于算力；光计算有高带宽/并行性，但扩展到 LLM 面临权重矩阵规模、模拟噪声与有限读出分辨率的误差累积、光–电域数据搬移/转换开销三大挑战。
  - **架构（多芯片 WDM 共享激活）**：把输入激活调制前移到分束器前，共享 MZI 组对激活幅度编码一次（幅度），再把光分束到各芯片；各芯片本地独立判定乘积符号（正/负分两个时隙 $t_1$/$t_2$，探测器积分），从而将输入调制器数与并行输出行数解耦。20 芯片/120 波长下激活 MZI 2,400→120（-95%）、总 MZI 4,800→2,520（-47.5%）；固定调制器预算下输出并行度翻倍（10→20 行）。同一阵列覆盖 Qwen3-0.6B 与 Qwen2.5-1.5B/3B/7B 全部前馈投影（Gate/Up/Down，28 层 84 投影），几何利用率 >95%（7B 99.47%）。
  - **数值保真度**：逐投影读出范围校准（而非统一满量程 120）；Qwen3-0.6B 仿真 12-bit 校准后困惑度仅比 BF16 参考高 0.005（无需重训/微调），12-bit 下 top-1 一致率 92.3%→97.6%、16 步完全一致续写 25%（4/16）→75%（12/16）；MMLU/TruthfulQA/GSM8K 分数接近数字参考，生成 SQL 与 Python 函数逐 token 一致。1.5B/3B/7B 仅做映射与速率估算，未做保真度仿真。
  - **性能估计**：固定 2,520 MZI 预算、输出并行翻倍；800 GB/s 输入带宽、250 MS/s 读出、投影内完全重叠下，前馈投影每 token 估计时间从 1.842 ms 降至 0.924 ms（-49.8%）；投影时间缩短使数字后端可用时间余量从约 0.09 ms 增至 1.01 ms；投影 520 tokens/s（与 RTX 4090/A100 SXM 基准接近），0.5 ms 后端 + 完全重叠时 702 tokens/s（+35.7% vs RTX 4090）。50 GB/s 下节省仅 4.5%。
  - **噪声与功率**：MZI 有限消光比 + 泊松散粒噪声近似高斯 + 接收机噪声模型；分支数增至 20 时每支路功率下降，需提高发射功率（1.2→12 mW 恢复困惑度 24.47/24.33；250 MS/s 时 12→120 mW 将困惑度 27.87 降至 23.93，BF16 23.88）。
- **技术价值**：高（细分方向；可复用架构思路 + 系统建模完整，但全部为数值仿真/投影估算，无流片与实测）
- **为何收录**：仓库已有集成光子传输中计算、100 波长并行光计算、光子芯粒、光子时域处理器、光子互联 prefill、Mie 光学计算、3D-NAND-CIM 等条目，但缺「多芯片 WDM 共享激活 + 带符号矩阵–向量乘 + 逐投影读出校准 + LLM 端到端时序/噪声建模」这一交叉子方向；本文补光计算从器件/算子演示走向 LLM 推理系统级建模的一环，与 #66 的实验型波长复用形成互补。
- **反向理由（一并记录）**：(1) **纯仿真、无硬件实测**——无流片/链路实测，消光比、超额损耗、串扰、热光调谐、激光器/频率梳、ADC/DAC 开销均未验证，实际性能可能显著低于投影值；(2) **端到端保真度只验证 Qwen3-0.6B**——1.5B/3B/7B 仅阵列映射/速率估算，最大 7B 距前沿规模仍远；(3) **校准依赖分布**——需 WikiText-2 验证集逐投影校准读出范围，换领域/模型/分布漂移未知，且增加校准与参数存储开销；(4) **关键假设偏乐观**——50/800 GB/s、250 MS/s、1/0.5 ms 数字后端、投影内完全重叠、可忽略串扰、均匀分光，49.8% 加速仅在 800 GB/s+250 MS/s+完全重叠成立；(5) **只加速前馈投影**——自注意力/非线性/残差/数字交换仍由电子端完成，batch=1、单序列、不含 prefill，不覆盖在线服务/长上下文/多用户；(6) **功耗与激光预算未做系统能效核算**（20 支路 12 mW，250 MS/s 120 mW）；(7) **对照基准不完全同口径**——数字 GPU 实测对光阵列投影模型；(8) **新颖性有限**——broadcast-and-weight/WDM/时分符号复用有前人源流，增量在 LLM 投影映射、校准与系统模型；(9) **无公开代码/补充材料**、arXiv v1 未见同行评议；(10) **仓库定位风险**——光学器件/体系结构论文，非模型算法突破。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML 404、`/src/` 返回 PDF，故由官方 20 页 PDF 经 `tools/build_pdf_source.py` 重建 `source-full.md`，`pdfimages` 抽取 5 图归档于 `works/imgs/arxiv-2612-33469/`。全文 3 个 chunk 并行 refined 逐译；核对引用 [1]–[41]、5 图、标题层级与关键数字一致；公式 (1)–(10) 由 PDF 文本层整理为可读 LaTeX。评审 2 处公式下标硬伤已修（式 (2) `w_{jb}`→`w_{jd}`；式 (5)/Methods 5 `\bar{w}_{jb}`→`\bar{w}_{jd}`、补 `s_{jb}^w`、`m_{jb}`→`m_{jd}`），译者注移出正文作校勘注并润色 2 处。41 条参考文献保留英文原文。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；式 (6) 的 $\sigma_{\mathrm{rx}}$ 因 PDF 文本层排布错乱按量纲/上下文还原（已加校勘注）；表格/补充材料未在 arXiv 正文提供；公式与数字按原文照录未独立复算；无代码环境未复现其仿真。

### 185. 以大语言模型生命周期为中心的数据视角

- **原标题**：A Data-Centric Perspective on the Lifecycle of Large Language Models
- **作者**：Jun Rao、Xuebo Liu、Haotian Yan、Junjie Shen、Haosi Mo、Yanghaopeng Dong、Zihao Yan、Ziyi Wang、Zhilin Li、Xiaojun Meng、Zixiong Yu、Liqun Deng、Jiansheng Wei、Yunhe Wang、Min Zhang
- **日期**：2026-12-21（arXiv:2612.34128v1，cs.CL；Comments 注明 Accepted to ACM Transactions on Intelligent Systems and Technology (ACM TIST)；44 页）
- **类型**：学术综述（数据中心化 LLM 全生命周期 / 数据基底-数据创建与选择-数据摄入策略 / 合成数据 / 智能体环境）
- **来源**：arXiv:2612.34128v1（44 页；正文约 13,000 英文词；7 图、16 表、314 条参考文献；配套仓库 https://github.com/raojay7/Awesome-LLMs-Data-AI）
- **译文**：[works/arxiv-2612-34128-translation.md](../works/arxiv-2612-34128-translation.md)
- **原文**：https://arxiv.org/abs/2612.34128 · [HTML](https://arxiv.org/html/2612.34128v1)
- **核心内容**：
  - **三层操作框架**：以三个操作性问题组织数据中心化 LLM 研究——Tier 1 **数据基底（Data Substrates）**：语料、指令集、偏好对、基准、推理结构、轨迹与可执行环境（仅评测基准仍属资源层而非训练监督）；Tier 2 **数据创建与选择**：标注、合成生成、响应重写、去重、质量过滤、子集选择等改变样本内容或数据集成员的操作；Tier 3 **数据摄入策略**：训练期序列打包、混合加权、课程排序、回放，推理期段落检索、上下文选择、验证器引导候选搜索。明确区分子集选择 vs 训练时采样、数据集构建 vs 查询时检索、轨迹合成 vs rollout 调度，LoRA/KL 正则等纯架构/优化机制不入 Tier 3。
  - **文献与方法**：覆盖预训练、后训练、推理、安全对齐、智能体与工具使用；主检索截至 2026-06，补充至 2026-12；314 条文献；三位作者独立标注 51 项研究中的 56 个匹配数据操作，一致率 96.43%（54/56），Fleiss κ=0.9594，两处分歧按归位规则解决；与 8 类既有综述逐项对比定位（表 1）。
  - **16 张表**：含数学/代码/安全/智能体数据集清单（约 8 张宽表、最多 21 行）、通用域与专门域数据资源表、正式前沿模型报告的数据实践对照（Llama 3.1、DeepSeek-V3/R1，表 2），以及 Tier 2/Tier 3 的含源证据决策矩阵（适用条件、成本、权衡与失效模式，带 arXiv/PDF 页锚点）。
  - **四个跨层结构性转变**：①数据价值日益模型条件化（损失/梯度/不确定性/当前能力决定暴露，而非静态清洗属性）；②自动合成把人类专长从实例标注迁移到任务规范、验证标准、环境设计与治理；③智能体系统把数据基底从静态轨迹扩展到可执行环境（按需生成任务、观测、失败、恢复路径与可验证奖励）；④数据优化延伸到权重冻结后的自适应检索、候选搜索与验证。
  - **开放方向**：领域数据稀缺、跨域复用、敏感性与隐私（差分隐私+审计）、智能体闭环数据飞轮、多源合成、人机协作、跨模态知识利用、数据效率、长度感知合成与选择、模型感知过滤、统一后训练、跨阶段复用、数据遗忘学习、自适应测试时策略。
- **技术价值**：中（偏中上）（无新方法/新实验，贡献是操作性三层分类 + 边界归位规则 + 4 项跨层趋势 + 16 张含源决策矩阵；分类辨析深度高于常见"扫地式"综述，但全部实证为二手报告值）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库数据工程线仅 #29 Data-DPO（Tier-2 单点方法）、#84 OmniTable（PB 级数据策展系统）及 #87/#113/#147 等领域综述，缺「数据中心化 LLM 生命周期 / 合成数据-摄入策略」上位框架；本文可把 #29 定位到其 3.2.2/3.2.3 小节，不与现有条目重复。收录边界：综述定位，价值在索引、分类判据与决策矩阵，不作为一手实验证据引用。
- **反向理由（一并记录）**：(1) **综述定位局限**——无新方法、新实验，结论均为二手报告值，不能当作"数据选择/合成有效"的一手证据；(2) **发表状态**——"ACM TIST 接收"来自 arXiv abs 页 Comments，v1 日期 2026-12-21，最终卷期以 ACM 页面为准；(3) **时效性强**——主体截至 2026-06、补充至 2026-12，2026 年大量预印本条目稳定性低，长期依赖其 GitHub 仓库维护；(4) **决策矩阵可操作性有限**——以方向性指导为主（保留集验证、匹配计算比较等），无阈值、成本区间或量化收益；(5) **一致性证据覆盖有限**——96.43%/κ 仅覆盖同团队三作者对 51 项研究 56 个操作的标注，不足以支撑全篇 300+ 文献的分类可靠性；(6) **作者视角偏置**——作者与资助来自华为体系，自引密度较高（[^183][^25][^26][^27][^36] 等），部分 2026 条目为同团队工作；(7) **原文自身瑕疵**——表 14 仅首行写"分类"其余单元格留空（译文原样保留）、图注末尾 LaTeXML alt 句重复（译文已清理）、表 2/15/16 部分链接为 arXiv PDF 页锚点可能失效；(8) **引用编号处理**——LaTeXML 内部 bib key 比显示序号大 1，重建时已统一重映射为显示序号 1..314，正文存在匿名引用直译" [^N] 从…合成"读感略硬；(9) **篇幅与维护成本**——44 页 7 图 16 表 314 文献，属仓库最长条目之一，核心判断多为领域共识、边际知识增量弱于具体技术报告；(10) **抓取**——abs 页抓取成功未用 fallback，全文来自官方 HTML/PDF，Figure 2 为内联 SVG 需以无头 Chrome 渲染。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML（804,928 B）+ 官方 44 页 PDF（3,268,111 B）经 `tools/build_source.js` 重建 `source-full.md`（82 标题、7 图、16 表、314 条参考文献；原文 Comments 称 6 图，实际 HTML 含 7 个 `ltx_figure`，Figure 2 为内联 SVG 分类树）；6 张 PNG 从 arXiv HTML figures 目录下载、Figure 2 以无头 Chrome 2× 渲染，7 图归档于 `works/imgs/arxiv-2612-34128/`（fig01–fig07，`sourceFigureCount: 7`）。正文 5 个 chunk 并行 refined 全文逐译：摘要、§1–§7、Limitations、Funding Declaration；参考文献 314 条保留英文原文。引用编号按显示序号重映射（bib key N → 显示 N-1），已核对正文引用 1..314 与定义一一对应、71 个外链 URL 无缺失、16 表列数一致、82 标题英中对应。评审发现并修正笔误/一致性问题：高质子空间→高质量子空间、检索引知→检索到的知识、组原则→组织原则、数据基础资源→数据基底、数据构建与选择→数据创建与选择、词元→token、策划→策展、晚期→后期退火；删除 7 条图注末尾重复的 alt 描述句。`bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核"零增写"；图内文字/分类树保留原图未本地化；表格数字按原文照录未独立复算；未访问配套 GitHub 仓库核对条目收录完整性；未对照 ACM TIST 正式发表版核对与 arXiv v1 的差异。

### 186. 面向 MLIR 编译器优化的多智能体强化学习

- **原标题**：Multi-Agent Reinforcement Learning for MLIR Compiler Optimization
- **作者**：Prakanth Thilakaraj、Gihan R. Mudalige
- **日期**：2026-12-19（arXiv:2612.32670v1，cs.LG；交叉 cs.DC；11 页）
- **类型**：学术论文（MLIR 编译器自动调优 / 协作多智能体强化学习 / 图神经网络代价模型 / 瓦片配置预测）
- **来源**：arXiv:2612.32670v1（11 页；6 图，其中 Fig. 3 为 MLIR 代码清单、5 张图形；4 表；13 公式；26 条参考文献）
- **译文**：[works/arxiv-2612-32670-translation.md](../works/arxiv-2612-32670-translation.md)
- **原文**：https://arxiv.org/abs/2612.32670 · [HTML](https://arxiv.org/html/2612.32670v1)
- **核心内容**：
  - **问题与形式化**：现代 MLIR 编译器 lowering 流水线暴露大量相互依赖的优化选择；先前 RL 方法多按单一优化问题、单智能体独立决策。本文提出 MARLIR，将基于 MLIR 的编译器自动调优建模为协作多智能体强化学习：同一阶段内不同操作类别由独立策略（`contraction` / `convolution`）预测配置，集中式评论家（critic）利用全局程序信息指导训练；形式化支持顺序多阶段 lowering（式 7 未来感知折扣回报、式 8 跨阶段总损失，但多阶段本身未做实验）。
  - **图表示与代价模型预训练**：将 MLIR IR 构建为融合控制流/数据流图（操作节点 + SSA 值节点），节点文本描述用 `all-MiniLM-L6-v2` 编码、形状经可学习编码器、边仅文本并补零；GNN 先以实测运行时间做监督回归预训练成代价模型（逐节点门控贡献 + 全局头，式 1–6），随后冻结编码器作为策略与评论家的共享特征提取器。数据集 100,796 样本（47,889 操作级 + 52,153 IREE dispatch 级 + 754 整模型），测试集 MAPE 15.9%/32.5%/39.9%，Spearman ρ≥0.96。
  - **IREE 实现与训练**：在 IREE 中预测收缩与卷积操作的瓦片配置并物化为 Transform 方言调优规范；PPO + Adam（lr 1e-4，每更新 16 回合、4 epochs，ε=0.2，熵系数 1e-3，梯度裁剪 0.5），matmul 训练 2000 回合、DNN 训练 4000 回合；动作空间 CPU matmul ~1.96×10^10、CPU conv ~4.1×10^7、GPU 对应 64,800 / 72,576，ResNet18 全部调优操作联合空间 >10^120。
  - **主结果**：CPU（AMD EPYC 9334）/ GPU（H100）上，8 个 matmul 单核相对 IREE 默认配置加速 1.20×–2.80×（CPU）与 1.30×–3.47×（GPU）；AlexNet / VGG16 / ResNet18 端到端加速 CPU 1.70×/2.05×/1.83×、GPU 1.82×/1.67×/1.30×。逐 dispatch 分析显示策略学到形状感知瓦片策略；逐 dispatch 奖励消融在 ResNet18 CPU 上收敛更快、终值更高（2.03× vs CTDE 1.83×，+10.9%），但训练耗时 33.13h vs 7.44h（CTDE 训练时间少 77.5%）。
- **技术价值**：中（首个把 MLIR 编译器自动调优形式化为协作 MARL 的工作，IREE 真实编译执行闭环 + 图代价模型预训练 + 逐 dispatch 消融完整；但多阶段形式化未实验、消融反证共享奖励非精度优势、仅单阶段两类操作且 CNN 负载）
- **为何收录**：用户经人类闸门确认选择 `works/` 正式收录。仓库已有 AI 编译器/MLIR 支线（#51 TensorLift、#52 Zomboss、#91 Nova、#93 KernelFoundry、#107 MaxKernel、#122 可重定向编译），分别覆盖 RTL 提升、智能体/进化/LLM 内核生成、解析式配置与布局形式化，缺「RL + CTDE 在 MLIR lowering 层做瓦片配置联合自动调优」一角；本文补该交叉支线，不与现有条目重复。
- **反向理由（一并记录）**：(1) **形式化与实验不匹配**——多阶段回报与总损失（式 7/8）无实验，实际仅单优化阶段 + 两类操作，结论自认留作未来工作；(2) **MARL/集中评论家必要性未证明**——消融中逐 dispatch 奖励更快且终值更高（2.03× vs 1.83×），CTDE 仅赢在训练时长（7.44h vs 33.13h）；(3) **基线偏弱缺同类对比**——仅相对 IREE 默认启发式，无随机/网格/贝叶斯/进化或 IREE 调优器基线，无多 seed，1.00×/1.01×/1.03× 落在噪声带；(4) **模型与负载覆盖窄**——端到端仅 AlexNet/VGG16/ResNet18 三个老 CNN，无 Transformer/LLM、无注意力、无动态形状，模型无关策略仍是未来工作；(5) **编码器预训练–RL 任务错配**——编码器仅在默认配置运行时预训练且 RL 期冻结，整模型 MAPE 39.9%、2× 内仅 78.7%，无「去掉 cost 预训练/换随机编码器」消融；(6) **数据/平台不一致**——代价模型数据在双路 Intel Xeon Gold 6530 采集，RL 评估 CPU 为 AMD EPYC 9334（表 3），跨平台迁移未讨论；(7) **可复现细节不足**——GNN 层数/宽度、形状编码器结构、PPO batch 组织等缺失，代码「计划开源」未发布；(8) **发表状态**——2026-12-19 v1 预印本，无同行评审/会议信息；(9) **引用瑕疵**——原文 [22] 将 HuggingFace `Transformers` 引用指向 Attention Is All You Need，译文忠实保留；(10) **仓库定位外围**——编译器后端/系统优化，对 LLM 无直接结论，摘要「最高 2.05×/1.82×」须限定为三个 CNN 最佳 checkpoint、相对默认启发式、单阶段。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML（LaTeXML，256 KB）+ 官方 11 页 PDF（1,081,611 B）经 `tools/build_source.js` + `tools/assemble_source.py` 重建 `source-full.md`。HTML 构建缺失参考文献（`ltx_bibliography` 为空），正文 26 个未解析引用 key 按首次出现顺序映射为 `[^1]`–`[^26]`，参考文献 26 条从官方 PDF 文本层抽取并保留英文原文；修复表格 `rowspan/colspan`（Table II/IV）。4 张 SVG + 1 张 PNG 从 arXiv HTML 下载并在 `works/imgs/arxiv-2612-32670/` 归档（fig01/02/04/05/06，`sourceFigureCount: 5`），Fig. 5（2 面板）/Fig. 6（5 面板）按原版面拼接；Fig. 3 为 MLIR 代码列表，译文保留为代码块。原文脚注 IREE 提交哈希 `d37fa5a838db382c4138e9612616cb0ac4ef448a` 保留为 `[^fn1]`。全文 5 个正文 chunk 并行 refined 逐译（参考文献 chunk 保留英文），修正抓取伪影（`320 MiB`、`1 s and 2 s`、`Index Terms` 重复、Table II 表头转义、Table IV 二级表头）；评审后补修下标 `\mathcal{D}_{\mathrm{disp}}` / `\mathcal{D}_{\mathrm{model}}` 与图 5/6 中文图注前缀。`bash scripts/check-consistency.sh` 全绿。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；图内英文标签保留原图未本地化；表格与公式按原文照录未独立复算；无代码环境未复现其编译/训练；未向作者确认 [22] 引用错位。

### 187. AI 如何改变 AI 研究

- **原标题**：How AI is changing AI research
- **作者**：Anthropic（机构署名）
- **日期**：2026-12-21（更新于 2026-12-22）
- **类型**：官方研究报告（内部 AI 使用度量 / AI 研发自动化 / 递归自我改进节奏；边界材料）
- **来源**：Anthropic Research（约 8,817 词；正文 7 节 + 附录 A–E；14 图 + 4 脚注 + 1 个评估 prompt 代码块）
- **译文**：[works/anthropic-ai-changing-ai-research-translation.md](../works/anthropic-ai-changing-ai-research-translation.md)
- **原文**：https://www.anthropic.com/research/ai-changing-ai-research
- **核心内容**：
  - **支出**：按 API 标价，2026 年中位 Anthropic 研究员 AI 智能体日支出从 1 月 $197 升至 11 月 $23,000（约 100 倍，假设区间 60–350 倍），第 90 百分位从 $839 升至 $252,000；90 分位/中位数差距从上半年 4–5 倍升至 11 月末 11 倍。
  - **自动化等级**：Anthropic R&D Automation Index 将 AI 研发分为 542 个工作流、AL0–AL5 评级；AL4 = 人类管理者 + AI 执行大部分工作（引用 Epoch 定义）。10 月最清晰工作 78%、最模糊工作 14% 处于 AL4+；分析/构建/沟通/运行/设计/决策任务分别约 78%/74%/70%/64%/32%/14%；无任何工作流达 AL5，但部分单个任务已达 AL5。
  - **活动量**：11 月人均代码产出约 2021–2024 均值 150 倍（系统遥测 146 倍）；核心训练团队训练运行次数约为 2025 年 6 倍（中位 8 倍、90 分位 28 倍）；工作轨迹数据显示 10 月人均完成工作约为 1 月 9 倍（中位，4 月 3 倍、7 月 5 倍）。
  - **人类角色**：自动化六要素（主动性 26%、职责授权 96%、访问权 66%、上下文 29%、能力 42%、决策权限 19%，1→10 月）；10 月约 14% 工作单元从头到尾无需人类介入；人类仍在目标设定、发布授权与卡住时介入。
  - **时间分配与风险缓解**：员工时间从 crisp 工作（24%→13%）转向 fuzzy 工作（19%→25%）；1–10 月模型开发员工时间 +37%、风险缓解 +191%（几乎三倍，主要来自安保/滥用防护/智能体监控）；模型开发 AL4+ 58% vs 风险缓解 37%；风险缓解 26% 时间在最模糊五分之一（模型开发 12%）。
  - **结论/立场**：AI 正在加快 Anthropic 研究；为 pace frontier 而延迟下一次主要预训练运行、转调 100+ 员工至安全/安保、支持前沿监管（风险评估/测试审计/嵌入式评估员/RSI 限速/pacing）。
  - **附录**：A 更长任务自主完成（按人类时长分桶；2–4 小时任务从约 20%→50%，与 OpenAI 46%/23% 不同口径）；B 工作领域定义；C 模糊度解释自动化差异但不解释时间迁移；D 数据集构建与局限（5,597 工作流、约 2,200 AI 研发工作流；遗漏私密频道/受限频道最多约 6% token 等）；E 各图方法/六要素定义/prompt。
- **技术价值**：中高（非模型技术突破；内部 AI 研发自动化的一手运营数据、AL 等级与六要素测量框架、crisp/fuzzy 自动化梯度有信息增量；机构自报、无外部验证）
- **为何收录**：仓库既有 AI for Science / 科研生产力条目多聚焦外部科研用户或学术实验（RCT、科学建模、Claude 形状的科学）；本文提供「前沿实验室内部 AI 如何自动化 AI 研发」的一手运营度量，补研发流程自动化、人类监督位置与风险缓解投入的证据。与 `anthropic-rsi-pace`（RSI 经济学理论建模与能力指数推演）为「理论 vs 内部运营数据」互补；与 `anthropic-social-science-rct`（外部社会科学家 RCT）、`teaching-ai-build-scientific-models`/`claude-shaped-science`（外部科学建模）不重复。
- **反向理由（一并记录）**：(1) **不可独立复核**——全部为 Anthropic 内部自报数据，外部无法验证原始工作轨迹/评级/抽样；发布方同时是「放慢前沿/支持监管」政策倡导者，存在选择性披露与立场驱动风险；(2) **标签未校准**——数据集未与人工评分者做一致性验证，自动化等级由 Claude 智能体与分类器生成，图区间仅覆盖抽样噪声、不覆盖标注误差；(3) **口径可争议**——AL4 定义、工作流划分、工作单元切分、「完成工作」判定含主观选择，API 标价映射假设使增长在 60–350 倍间变化；(4) **覆盖不完整**——遗漏私密频道/私信/受限频道（最多约 6% 内部智能体 token）、智能体框架内部工作与未记录线下工作；数据主要截至 10 月，未反映后续安全人员调动与推迟预训练；(5) **因果解释有限**——不能直接证明 AI 能力提升或研究突破速度加快；(6) **主题偏离**——偏 AI 研发治理、组织经济学与安全政策，非纯模型技术进展。
- **抓取与档案说明**：`baoyu-url-to-markdown` 一次成功（未用 fallback），全文 55 KB + 14 图（webp）+ 封面 jpg；另存 `source.html` 与 JSON-LD 核对日期。图改名 `fig01..fig14.webp` + `cover.jpg` 归档于 `works/imgs/anthropic-ai-changing-ai-research/`。全文 3 个 chunk 并行 refined 逐译；脚本核对脚注 `[^1]`–`[^4]`、14 图、标题层级、外链一致；prompt 代码块保留英文原文；评审指出的 3 处硬伤已修（`in-person work`→「线下（面对面）工作」、`each person's own agent use`→「自身智能体使用量」、脚注 3「我们遗漏的空间」），六要素术语统一为「主动性（initiative）/ 职责授权（remit）/ 访问权（access）/ 上下文（context）/ 能力（capability）/ 决策权限（authority）」，containment 统一为「隔离」，并润色 2 处。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；少量 ASCII 直引号与个别润色级措辞未逐一统一；原始内部数据不可获得，数字按原文照录未独立复算。

### 188. 在 bank 级存内计算上刻画分组查询注意力

- **原标题**：Characterizing Grouped-Query Attention on Bank-Level Processing-in-Memory
- **作者**：Gunjan Jha、Anshul Jha、Jeeho Ryoo、Eugene John
- **日期**：2026-12-19
- **类型**：学术论文（硬件体系结构 / bank 级 PIM / GQA / MoE / 推理加速；命令级仿真）
- **来源**：arXiv:2612.31869v1 [cs.AR]（11 页；正文 8 节 + Acknowledgment + References 43 条；12 图 4 表）
- **译文**：[works/arxiv-2612-31869-translation.md](../works/arxiv-2612-31869-translation.md)
- **原文**：https://arxiv.org/abs/2612.31869 · [HTML](https://arxiv.org/html/2612.31869v1)
- **核心内容**：
  - **问题**：既有 bank-level PIM（AttAcc、DCC）只用 MHA 评估；现实 LLM 采用 GQA（g 个 query head 共享 1 个 K/V head）与 MoE。本文在 DCC 的 Ramulator 2.0 命令级仿真上把 attention tiling 扩展到 GQA，分离硬件固有成本与数据映射成本。
  - **关键阈值**：GQA 成本更取决于每设备持有的 K/V 头数（乘 batch）而非组大小 g；当 K/V 头多到占满 16 个 PIM 组时 attention 耗时与 MHA 相差 ≤9%；更少时短上下文必然 MAC 受限（利用率 67%/22%），长上下文必然查询复制，tuned mapping 最多比 fixed 快 2.01×。
  - **映射规则与预测器**：从最佳 tiling 结构推出无副本映射规则——32 个 GQA kernel 形状 32/32 命中最佳，315 个端到端推理表 73% 命中、平均达最佳 98.6%（优于 fixed 82.2% 与含 g 重训预测器 94.4%）；DCC 的 MHA 训练 XGBoost 预测器在 GQA kernel 上仅 46% 选最佳，g 必须进特征且需密集 profiling。
  - **端到端与 MoE**：GQA 降低的是 PIM 端到端加速上界而非效率（AttAcc Base+DCC 1.50→1.34×，≥89% 增益来自把 QKV 生成/投影放上 PIM，而非 attention 映射）；MoE 专家层仅每 expert ≤4–8 token 时从 PIM 获益；相对复用 K/V 数据的 GPU 下界，PIM 在 MQA 下全面落后（0.21–0.91×）。
  - **表格**：Table 1 仿真系统时序；Table 2 模型规格（GPT-3 13B、LLaMA 65B、Llama-3-70B、Mixtral-8x7B、Qwen2.5-72B）；Table 3 逐 (g,L) 最佳 tiling；Table 4 DCC 预测器在 GQA 形状上的表现。
- **技术价值**：中偏高（体系结构刻画与评测，非新硬件/新算法；阈值判据、无副本映射规则与对 AttAcc/Duplex 对立判断的修正有实质新意；单模拟器/单架构族参数化扫描）
- **为何收录**：仓库已有模拟 CIM（#133 3D-NAND-CIM）、DRAM-PU 数制（#176 PolyPUM）、HBF-HBM 异构内存与专家迁移（#175）、KV 缓存卸载（#162 MFlashKV、#167 KVCC）、2.5D chiplet/晶圆级/光计算/量子存储等，但缺 HBM-PIM / bank-level DRAM PIM 具体架构（AttAcc、Samsung HBM-PIM）、PIM 编译器数据映射（DCC tiling search）与 GQA/MoE 适配性。本文提供「K/V 并行度 16 阈值」「g 必须为编译器特征」「层放置优先于映射」等可引用判据，与 #175 在 MoE 层交叉互补而非重复；属「硬件基础设施 + 推理优化」支线。
- **反向理由（一并记录）**：(1) **纯仿真无实测无硅验证**——全部结论依赖 DCC 仿真器（AttAcc/HBM-PIM 后端 + A100 性能模型），GPU 基线为两种解析模型，作者自承真实 GPU 介于其间，绝对加速比（4.5–5.6×、1.50× 等）不可直接外推；(2) **模型/形状覆盖有限**——端到端仅 5 类模型，d_head 固定 128、FP16、5 台 16 GB HBM3，未覆盖 FP8/FP4、MLA/稀疏注意力、>4096 长上下文；(3) **未指明开源**——无代码/数据链接，复现需自建 DCC 仿真链路；(4) **原文表述含糊**——V-C「表 IV 以两种版本应用」与随后三组配置表述含糊，译文照译；Table 4 的 %of-best 与 Subopt. 看似反直觉（对应不同子集）；(5) **写作合规披露**——致谢明示 Claude 润色文字并编写绘图脚本（作者负责代码/数据/文本），译文原样保留；(6) **定位**——与仓库主线（模型/训练/对齐/数据）弱相关，强相关为硬件基础设施 + 推理优化支线。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML（LaTeXML 266 KB）+ 11 页 PDF 重建 `source-full.md`。修复 `build_source.js`：`TABLE I:` 原先匹配到 `TABLE` 中 `L` 得 50，改为剥离 `TABLE`/`Table` 前缀后转罗马数字（Table 1–4 正确）；12 图（11 SVG + fig07 PNG）按正文图序重命名归档于 `works/imgs/arxiv-2612-31869/`。全文 3 个 chunk 并行 refined 逐译；核对 44 处引用、12 图、4 表行数一致、关键数字一致；评审 2 处硬伤已修（V-B「全部调优分块」→「全部分块」；V-C「形状态」→「形状」），摘要/III-E 润色 3 处（PIM 组（bank 分组）、最多快 2.01×、覆盖任何路由）。43 条参考文献保留英文原文。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；表题在正文「表 1/表 2」与「表 III/表 IV」及 `**Table 3**` 之间存在体例混用；少量中英混用（attention/kernel/inference 模式）未逐一统一；表格数字按原文照录未独立复算；无代码环境未复现其仿真。

### 189. 大语言模型中上位性电路的进化搜索

- **原标题**：Evolutionary Search for Epistatic Circuits in LLMs
- **作者**：Aviral Chawla、Giorgio Boccarella、Juniper Lovato
- **日期**：2026-12-21
- **类型**：学术论文（机制可解释性 / 电路发现 / 进化搜索 / 适应度景观与上位性）
- **来源**：arXiv:2612.35760v1 [cs.LG]（交叉 cs.CL / cs.NE；25 页；正文 8 节 + 致谢 + 参考文献 48 条 + 附录 A–C；7 图 7 表 2 算法 11 公式 1 脚注）
- **译文**：[works/arxiv-2612-35760-translation.md](../works/arxiv-2612-35760-translation.md)
- **原文**：https://arxiv.org/abs/2612.35760 · [HTML](https://arxiv.org/html/2612.35760v1)
- **核心内容**：
  - **问题**：归因式电路发现（EAP-IG、CEAP 等）在模型大部分完好时给每条边打分再取 top-k；移除其他边后边重要性会变化，需整电路评估，但候选子图空间（$2^M$；GPT-2-small $M=32{,}491$）无法穷举。
  - **方法 AES**：归因导出电路热启动 + 固定边预算下简单边交换/变异（Swap：加一条 on-path 边、删一条 active 边；Route：经中间节点加 in/out 边、删两条 active 边）；逐代整电路评估「逐提示 logit 绝对误差」，只保留严格改进；对应 $(1+\lambda)$ 精英进化。
  - **结果**：MIB 9 个模型–任务对上 AES 取得最低 CMD（3 对与 EAP-IG 持平）；Qwen-2.5-0.5B IOI 0.1% 边预算留出忠实度 0.33→0.83（Llama-3.1-8B 0.21→0.97，三次均值），仅保留 0.1% 边；对未见 prompt 模板/姓名顺序/反事实稳健；同一热启动三次运行得到不同但忠实度相当电路（共享 73–80% 边；Jaccard 最低 0.32；跨起始最低 0.29）。
  - **景观分析**：单步变异近似可加（局部斜坡平滑，贪心可下行），但长轨迹积累显著**上位性（epistasis）**——晚期有益的交换在起点可能有害，故静态边排序在稀疏预算下误导；归因电路位于通向共同高忠实度盆地的斜坡，盆地内不同电路由近中性路径相连（共享 15 个 attention head，但共享边只恢复全电路相对空电路改进的 60%）；随机初始化位于平坦区几乎无进展。
  - **附录 A–C**：Algorithm 2、超参 Table 2、faithfulness/CPR/active edges/多种子/起始电路消融 Table 3–6、电路间路径 barrier/dip Table 7 与图 5–7；来源脚注说明非重叠变异可交换。
- **技术价值**：高（方法/概念层面，非范式突破；把整电路评估用于电路发现并揭示稀疏电路景观的上位性与近中性路径；算法本身是成熟进化搜索套路）
- **为何收录**：仓库已有 #153 RCD（用 EAP-IG 做推理电路蒸馏）、#114 SAE 特征干预 CoT、#171 JEPA-SAE 时序模型可解释性等，但没有「电路发现算法本身 + 进化搜索 + 适应度景观/上位性」这一支线；本文补该盲区，并与 #153 构成「EAP-IG 作为起点/工具 vs 作为被改进对象」互补而不重复。
- **反向理由（一并记录）**：(1) **预印本**——未见同行评审；MIB 覆盖 9 对但模型限于 GPT-2-small、Qwen-2.5-0.5B、Llama-3.1-8B，任务以 IOI/MCQA/算术/ARC 为主，外推性有限；(2) **算法 novelty 偏弱**——$(1+\lambda)$ 精英进化 + 边交换是成熟套路，贡献主要在整电路评估与景观分析；(3) **成本高**——每 run 4,000 次候选电路前向评估，远贵于归因；随机初始化几乎无进展，效果依赖 EAP-IG/CEAP 热启动，是大模型上的 proof of concept；(4) **反事实与景观边界**——ABC 反事实下所有方法大幅掉点，AES 仅最小预算保留优势；近中性路径仅验证到 0.014 势垒与单一 Qwen IOI 0.1% 案例；(5) **优化边界**——只搜 attention head/MLP 边粒度，更细粒度（神经元/稀疏特征）是否保持景观结构未验证；(6) **体例**——Table 1 题注称 runner-up 带下划线，但源 HTML→Markdown 转换未保留。
- **抓取与档案说明**：`baoyu-url-to-markdown` 抓 abs 页成功（未用 fallback）；arXiv HTML（LaTeXML 337 KB）+ 25 页 PDF 重建 `source-full.md`。7 图（6 SVG + fig04 PNG）归档于 `works/imgs/arxiv-2612-35760/`；复用 `build_source.js` 适配元数据/图片（fig04 png）并修复 TABLE 编号前缀。全文 4 个 chunk 并行 refined 逐译；核对 `[^1]`–`[^48]`/`[^fn1]`、7 图、7 表 74 行、11 公式、算法 1/2、脚注一致；评审 3 处硬伤已修（「保真度」→「忠实度」、「数量上位性」→「幅度上位性」、「贪心攀登」→「贪心沿坡下行」），润色 4 处（开销更大、交互感知、有理论依据、势垒不超过 ε）。48 条参考文献保留英文原文。
- **未核对项（诚实记录）**：未逐句人工复核「零增写」；Table 1 的 runner-up 下划线标记在源转换中丢失未补；表格数值按原文照录未独立复算；无代码环境未复现其 4,000 次前向评估实验。

## 🔍 观察项 / 候选材料（不计入 189 篇）

| 候选                                             | 类型         | 去向   | 角度 / 为何只做观察项                                                                                                                                                                                                                                    | 原文                                                                                                                                                                                              |
| ------------------------------------------------ | ------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LLaDA 2.2：全球首个 Agentic 扩散模型             | 科技报道     | 观察项 | 蚂蚁 inclusionAI 团队。扩散模型在 LLM Agent 任务的突破：Levenshtein 编辑范式 + L-EBPO 强化学习 + BlockRouting（128K上下文）。Agent 任务性能接近自回归（差距 <2分），效率提升 1.64×。科技报道非学术论文，但技术信息完整。                                 | [量子位](https://www.qbitai.com/2026/07/461650.html) · [技术报告](https://github.com/inclusionAI/LLaDA2.X/blob/main/LLaDA2_2_tech_report.pdf) · [GitHub](https://github.com/inclusionAI/LLaDA2.X) |
| DualDecoder：通过预测性预取加速长上下文 LLM 推理 | 学术论文摘要 | 观察项 | Zuning Liang 等。稀疏 KV 缓存优化：双 token 解码流水线预测关键 KV 条目，实现预取与计算重叠，消除辅助状态的 GPU 内存开销。2.62× 吞吐量提升。仅摘要页翻译，完整论文待补充。                                                                                | [arXiv](https://arxiv.org/abs/2607.26475) · [译文](../translate/20260731-arxiv-2607-26475/translations/dualdecoder/translation.md)                                                                |
| OpenAI GPT-5.6 自我进化技术                      | 科技报道     | 观察项 | 智东西（2026-07-30）。AI 自主优化 GPU kernel（成本降低 20%）+ speculative decoding（效率提升 >15%）+ Agent 框架优化（lazy loading / prompt caching / append-only）+ ARC-AGI-3 性能 4.9× 提升（7.8%→38.3%）。科技报道非官方技术博客，但包含完整性能数据。 | [36kr](https://eu.36kr.com/en/p/3917509136346498) · [译文](../translate/2026-08-01-batch/works-ready/openai-gpt56-self-evolution-translation.md)                                                  |
