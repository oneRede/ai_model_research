# AI 大模型进展追踪 AGENTS.md (Directory Guide)

## Directory Purpose & Navigation Rules

### **AI Model Research Repository Guidelines**

**Focus**: Track and catalogue global AI large-scale model technical advances, focused on innovation and breakthroughs in model, algorithm, data, hardware aspects.

**Do NOT archive**: Pure application cases (unless demonstrating new model capabilities), development tools & frameworks, business analysis and market reports.

## Archive Scope (Included)
- **New Model Releases**: GPT, Claude, Gemini, LLaMA and mainstream versions with capability evolution
- **Architectural Innovation**: Transformer variants, MoE (Mixture of Experts), State Space Models, new attention mechanisms
- **Training Techniques**: Pre-training methods, continuous learning, long-context extension, multimodal fusion training
- **Alignment & Safety**: RLHF, Constitutional AI, Red Teaming, data synthesis, safety guardrails
- **Benchmarks**: New evaluation methods, benchmark datasets, capability testing frameworks (reasoning, planning, tool use, etc.)
- **Model Capability Research**: Emergent capabilities, generalization, robustness, interpretability, in-context learning
- **Inference Optimization**: Quantization, pruning, distillation, KV-cache optimization, speculative decoding
- **Hardware & Infrastructure**: Training cluster architecture, GPU/TPU optimization, distributed training, inference acceleration
- **Data Engineering**: High-quality dataset construction, data cleaning, synthetic data generation, data ratio strategies

## Directory Structure

### thinking/
**Purpose**: Philosophical independent thinking, critical questioning of claims
**Content**: Long-form critiques (50+ lines), deep doubt on methodology, theoretical foundations
**Style**: Socratic questions ("为什么", "如何论证", "是否存在逻辑漏洞")
**Entry Rule**: Must have ≥3 substantive points (not rhetorical)

### feedback/
**Purpose**: Implementation pitfalls, iteration history, failure analysis
**Content**: Failed experiments, practical bugs, version changes, iteration notes
**Style**: Action-oriented, include specific version/date references for reproducibility
**Format**: Concrete problems + concrete solutions attempted
**Entry Rule**: Must cite specific version or date for verifiable reference

### works/
**Purpose**: Public-facing model showcases, proof-of-concept implementations
**Content**: Actual functional demos that showcase new capabilities
**Style**: Showcase-specific features with technical depth, suitable for sharing
**Format**: Works must demonstrate specific AI capability improvements over predecessors
**Entry Rule**: Must be a working implementation demonstrating concrete improvement

### references/
**Purpose**: Citable sources for the research tracking system
**Content**: Articles, papers, technical reports with URLs and metadata
**Style**: Citation-ready format with author/title/publication info
**Format**: Each entry must have clear identification of source and publication date
**Entry Rule**: Must be properly cited in analysis files

### prompts/
**Purpose**: Verified, effective prompt accumulation for future reuse
**Content**: Prompts that produce high-quality outputs
**Style**: Template-based, parameterizable where applicable
**Format**: Include example inputs/outputs to show expected behavior

## Quality Assessment Criteria (per curate-research skill)

| Criterion | Satisfactory | Recommended | High-Value |
|-----------|--------------|-------------|------------|
| Content Relevance | Within broad AI research scope | Core topic with novelty | Technical breakthrough or paradigm shift |
| Technical Depth | Describes surface-level features | Explains mechanism clearly | Discovers new capability/methodology |
| Practical Value | Conceptual or theoretical contribution | Reproducible implementation available | Industry-worthy innovation worth learning from |
| Citation Risk | General public knowledge | Minor to moderate citation needed | High-citation, highly referenced |

## Entry Rule Summary

| Directory | Min Length | Max Date Span | Style Focus | Requires Citation in Analysis? |
|-----------|------------|---------------|-------------|-------------------------------|
| thinking/ | 1 file | Any (≤3 years) | Critical questioning | Optional if sufficiently developed |
| feedback/ | 1 file | Version/date specific | Implementation + versioning | ✅ Yes |
| works/ | 1 file | Current implementation showcase | Functional demo | ✅ Yes |
| references/ | URL entry | Publication-date specific | Citable with metadata | ❌ No (cited elsewhere) |
