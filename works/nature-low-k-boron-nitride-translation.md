---
title: "集成于硅上的低介电常数非晶氮化硼薄膜的室温等离子体增强生长"
titleEn: "Room-temperature plasma-enhanced growth of low-κ amorphous boron nitride thin films integrated on silicon"
sourceTitle: "Room-temperature plasma-enhanced growth of low-κ amorphous boron nitride thin films integrated on silicon"
authors: ["Daehyun Ko", "Marc Reynaud", "Kevin C. Matthews", "Xun Zhan", "Agham Posadas", "Joel D. Graves", "John Carroll", "Sergio Gamez-Puente", "Hu Li", "Peter Ventzek", "Jianping Zhao", "Yamato Tonegawa", "John G. Ekerdt", "Jamie H. Warner"]
sourceAuthor: "Daehyun Ko, Marc Reynaud, Kevin C. Matthews, Xun Zhan, Agham Posadas, Joel D. Graves, John Carroll, Sergio Gamez-Puente, Hu Li, Peter Ventzek, Jianping Zhao, Yamato Tonegawa, John G. Ekerdt, Jamie H. Warner（University of Texas at Austin；Tokyo Electron America, Inc.；Tokyo Electron Technology Solutions Ltd.）"
affiliations: ["德克萨斯大学奥斯汀分校", "Tokyo Electron America, Inc.", "Tokyo Electron Technology Solutions Ltd."]
publishedAt: "2026-12-08"
sourcePublishedAt: "2026-12-08"
sourceUrl: "https://www.nature.com/articles/s41467-026-80097-4"
doi: "10.1038/s41467-026-80097-4"
journal: "Nature Communications"
topics: ["低介电常数材料", "非晶氮化硼", "等离子体增强沉积", "BEOL 互连", "薄膜表征", "MIM 电容器"]
tags: ["low-κ dielectric", "amorphous boron nitride", "a-BN", "borazine", "plasma-enhanced growth", "room-temperature deposition", "BEOL interconnect", "MIM capacitor", "XPS", "EELS", "XRR"]
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "官方开放获取 PDF（13 页，双栏裁剪 pdftotext 重建）→ 6 张编号图（4 张 pdfimages 原始嵌入图 + 2 张矢量整页渲染）→ refined 全文逐译与评审修订"
sourceFigureCount: 6
pipelineRunId: "20261217-nature-low-k-boron-nitride"
pipelineSource: "translate/20261217-nature-low-k-boron-nitride/works-ready/nature-low-k-boron-nitride-translation.md"
---

# 集成于硅上的低介电常数非晶氮化硼薄膜的室温等离子体增强生长

> 原文：[Room-temperature plasma-enhanced growth of low-κ amorphous boron nitride thin films integrated on silicon](https://www.nature.com/articles/s41467-026-80097-4)
> 作者：Daehyun Ko、Marc Reynaud、Kevin C. Matthews、Xun Zhan、Agham Posadas、Joel D. Graves、John Carroll、Sergio Gamez-Puente、Hu Li、Peter Ventzek、Jianping Zhao、Yamato Tonegawa、John G. Ekerdt、Jamie H. Warner
> 单位：Texas Materials Institute，德克萨斯大学奥斯汀分校；物理系，德克萨斯大学奥斯汀分校；McKetta 化学工程系，德克萨斯大学奥斯汀分校；Tokyo Electron America, Inc.；Tokyo Electron Technology Solutions Ltd.；Walker 机械工程系，德克萨斯大学奥斯汀分校
> 发表：*Nature Communications*，2025 年 12 月 2 日收稿，2026 年 11 月 6 日接收，2026 年 12 月 8 日在线发表（Article in Press）｜DOI: [10.1038/s41467-026-80097-4](https://doi.org/10.1038/s41467-026-80097-4)

**译者说明**：本文为 *Nature Communications* 开放获取研究论文，正文包括摘要、引言、结果与讨论（6 个三级小节）、方法（5 个三级小节）、数据可用性、56 条参考文献，以及致谢、作者贡献、基金资助、利益冲突声明与附加信息；共 6 张编号图，主文无表格与编号公式。译稿逐节完整对译，术语首现给出中文全称与英文原文/缩写，化学式、谱峰符号、数值、单位与误差范围照录。图内英文标注保留原图未替换；图注完整译出。参考文献保留英文原文与编号。原文多处引用的补充材料（Figs. S1–S16、Table S1）与 Source Data 未随本稿收录，译文中保留原引用并加译者注。

## 摘要

先进互连用低介电常数（low-κ）介电材料的发展，要求材料同时兼具低介电常数、低热预算工艺与电学稳定性。非晶氮化硼（amorphous boron nitride，a-BN）是有前景的候选材料，但传统沉积通常需要较高的温度。本文证明，以环硼氮烷（borazine）在 25 °C 下进行等离子体增强生长，可制备出厚度在 1–50 nm 范围内可调、杂质含量低的化学计量比 a-BN 薄膜。所得薄膜完全非晶、致密且平滑，击穿场强约为 4.4 MV/cm。采用这些薄膜制成的金属–绝缘体–金属（MIM）电容器表现出可重复的介电常数：对于约 19.5 nm 厚的薄膜，介电常数低至约 2.78。由延长等离子体处理制备的 a-BN 薄膜所构成的电容器，在环境条件下存放两个月后仍保持介电性能。生长机理研究表明，环硼氮烷先吸附，随后在等离子体激活过程中转化为 BN，从而实现对亚纳米级精度的厚度控制。这些结果共同建立了一条实用的、可在室温下制备 low-κ a-BN 介电材料的工艺路线，为下一代互连架构提供了可扩展性与可靠性。

非晶氮化硼（a-BN）已成为先进微电子互连中一种有前景的 low-κ 介电材料，因为已有研究报道其具有低介电常数、热稳定性以及潜在的铜扩散阻挡能力<sup>1–3</sup>。随着互连尺寸缩小到 10 nm 以下的区间<sup>4</sup>，相邻金属线之间的寄生电容会显著限制信号传播速度、加剧串扰，并提高电阻–电容（RC）延迟与功耗<sup>5,6</sup>。在这些条件下，传统的二氧化硅（SiO<sub>2</sub>，κ ≈ 3.9）和氮化硅（SiN，κ ≈ 6–9）已不再能满足日益严格的后段制程（back-end-of-line，BEOL）要求<sup>7,8</sup>。氮碳化硅（SiCN）是 SiN 引入碳后的衍生物，是器件模块中当前使用的 low-κ 介电材料，其 κ 值通常在 2.8–3.3 之间，具体取决于碳含量；不过过量的碳掺入会降低薄膜密度与机械强度，限制其在先进 BEOL 集成中的适用性<sup>9</sup>。人们也探索了替代的 low-κ 介电材料。掺氟氧化物材料，如氮氟硅酸盐玻璃（nitrogen-fluorinated-silicate-glass，N-FSG），可将 κ 从约 3.8 降低到约 3.4<sup>10</sup>，但它们难以达到 low-κ 介电值，且常受限于较差的热稳定性和不足的阻挡完整性<sup>11</sup>。多孔有机硅酸盐玻璃（porous organosilicate glasses，porous OSG）可将介电常数降低到约 2.0<sup>12</sup>，但这一改进是以机械强度差和集成困难为代价的<sup>13</sup>。晶态六方 BN（h-BN）也已被研究，但其面外介电常数约为 3.2–3.6<sup>14</sup>，面内约为 6.8–6.9<sup>14</sup>，对下一代 low-κ 介电材料而言过高。相比之下，超薄 a-BN 薄膜（本文定义为厚度 ≤10 nm 的薄膜）已报道的介电常数范围为 1.16 至 4.6<sup>15–19</sup>；此前的研究还提示它可能具有扩散阻挡行为，并与互补金属–氧化物–半导体（CMOS）相关工艺条件兼容<sup>1–3</sup>。综合来看，这些发现促使人们进一步研究 a-BN，将其作为 BEOL 集成中介质沉积模块的候选 low-κ 介电材料。在传统的双大马士革（dual-damascene）工艺中，low-κ 介电材料在金属化之前沉积到下层介电表面上（通常为 SiCN、SiC、SiCO 或氧化物刻蚀停止层）。因此，本工作着重于在代表这一集成阶段的氧化物表面上，确定 a-BN 在室温（约 25 °C）下的生长化学、结构与介电性能。后续的 Cu 金属化与互连可靠性研究则属于 BEOL 认证的后续阶段。

在以往的工作中，a-BN 沉积是通过较高衬底温度（通常 >300 °C）下的等离子体增强化学气相沉积（PE-CVD）<sup>15</sup>，或在 250 °C 下使用 BCl<sub>3</sub> 和 NH<sub>3</sub> 等双前驱体的原子层沉积（ALD）<sup>18</sup> 实现的。虽然 PE-CVD 可以制备 κ 值在 1.16–3.12 范围内的 a-BN 薄膜<sup>15,19</sup>，但高温工艺，尤其是使用有机硼前驱体时，往往引入碳（有时还有氧或氢）杂质，从而损害薄膜的结晶质量和介电可靠性<sup>20</sup>。热 ALD 需要 200 °C 以上的温度才能分解其前驱体，NH<sub>4</sub>Cl 等副产物还会进一步污染薄膜<sup>21</sup>；而低温操作又会损害高深宽比结构中的保形覆盖<sup>22</sup>。像环硼氮烷（borazine，B<sub>3</sub>N<sub>3</sub>H<sub>6</sub>，缩写为 BZ）这样的单源前驱体非常适合 BN 薄膜生长，因为其硼氮比天然为 1:1，并且避免了双前驱体副产物的生成<sup>23,24</sup>。已有多个课题组探索了 BZ 的多功能性：Yamamoto 等人采用电感耦合等离子体化学气相沉积（ICP-CVD），在 400–500 °C 下以 BZ 为前驱体，在 Si 和石英上无催化剂生长出连续的多层 h-BN（>5 nm）<sup>25</sup>；Hong 等人在 400 °C 下通过 ICP-CVD 制备了超薄 a-BN 薄膜，其在 1 MHz 下的 κ 低至 1.16，具有优异的击穿场强和稳健的扩散阻挡性能<sup>15</sup>。此外，在 100 °C 下对 BZ 进行电子增强 ALD 已能生成湍层 BN，每循环约 3.2 Å<sup>26</sup>。

一种能够在室温或接近室温下实现化学计量比 a-BN、同时尽量减少碳/氧污染的单源前驱体沉积方法，将是 low-κ 介电材料集成的重要进展。通过将可控的前驱体表面吸附与高能等离子体物种结合，等离子体增强（PE）生长可以在接近环境温度的条件下直接在目标衬底上分解前驱体，实现具有埃米级精度的逐层生长<sup>27,28</sup>。本文研究使用 BZ 和 Ar 等离子体在 25 °C 下进行 a-BN 的 PE 生长，如图 1 的示意图所示。

## 结果与讨论

### 室温 PE 生长

在反应器示意图（图 1a）中，涡轮分子泵将本底压力维持在 10<sup>−7</sup> Torr 的低量级，而能够测量低至 0.5 mTorr 的电容压力计记录每个循环开始前所报告的压力。BZ 储存在 −5 °C 下并以脉冲方式引入腔体，而 100 MHz 容性耦合等离子体（capacitively coupled plasma，CCP）源位于接地的衬底台之上，在 25 °C 下工作。图 1b 给出了一个循环中具有代表性的压力–时间曲线：腔体压力从 0.5 mTorr 开始，在 BZ 剂量阶段升至 300 mTorr，在吹扫/抽空步骤中短暂下降，然后在 Ar 等离子体脉冲阶段回到 300 mTorr，最后回到 0.5 mTorr。通过在室温下重复这一四步循环（BZ 剂量、吹扫/抽空、等离子体暴露、吹扫/抽空），即可实现厚度的线性生长（图 2c），制备出超薄、均匀的薄膜。选用带有自然氧化层的 SiO<sub>2</sub>/Si(001) 晶圆作为生长衬底，是因为它们提供了稳定的氧化物介电表面，可代表 BEOL 制造中介质沉积阶段遇到的介电与刻蚀停止界面。这一配置使人们能够独立于后续金属化工艺，研究 a-BN 的本征成核、等离子体辅助生长化学、结构演化与介电性能。

![图 1](imgs/nature-low-k-boron-nitride/fig1.png)

**图 1 | 室温下 a-BN 的 PE 生长流程综合示意。** (a) 反应器硬件，包括射频（RF）等离子体系统。(b) 一个沉积循环的压力–时间曲线。(c) 单个沉积循环的原子级示意图。

最后，图 1c 在分子水平上示意了每个循环如何开始：BZ 分子吸附到 SiO<sub>2</sub>/Si(001) 衬底表面和/或已形成的 BN 层上，构成吸附层。当点燃 Ar 等离子体（300 mTorr）时，高能 Ar<sup>+</sup>/Ar* 物种轰击吸附的 BZ，打断 B–H 和 N–H 键<sup>29</sup>，并将剩余的原子重新组装成 a-BN 网络。该循环不断重复，直至达到所需的薄膜厚度。

### 生长特性与键合结构

图 2 给出了室温下生长的 a-BN 薄膜的代表性 X 射线光电子能谱（X-ray photoelectron spectroscopy，XPS）与傅里叶变换红外光谱（Fourier transform infrared spectroscopy，FTIR）结果。XPS 得到的 B 1s（图 2a）和 N 1s（图 2b）谱来自一个 20 循环的薄膜，对应图 2c 中的一个数据点。在 B 1s 区域，位于 190.5 eV 的主峰表明 BN 中存在 B–N 键<sup>15,28,30,31</sup>。通过分峰拟合出一个位于 191.7 eV 的弱高结合能组分，对应于来自界面或环境的微量 B–O 键<sup>15,31</sup>。低结合能处没有肩峰（例如约 189 eV 处来自 B–C 的信号）<sup>31</sup>，证实硼主要与氮成键。类似地，对 N 1s 谱进行拟合得到一个位于 398.3 eV 的主组分，这是 BN 中 N–B 键的特征峰<sup>15,28,30,31</sup>。位于约 399.3 eV 的小肩峰约占 N 信号的 2.9 at%，可归因于 N–C 与 N–H 键合构型的卷积<sup>31,32</sup>。这一 399.3 eV 的特征可能源自界面贡献和室温等离子体过程残留的氢，因为衬底在相近结合能区域也表现出相似信号，而且 FTIR 分析证实了 N–H 键的存在。

当 PE 生长循环数在 0 至 20 之间变化（300 mTorr 下 18 Torr·s 剂量）时，薄膜厚度从 0 nm（0 循环）增加到 0.9 nm（5 循环）、2.2 nm（10 循环）、3.7 nm（15 循环）和 5.0 nm（20 循环）（图 2c）。对 5–20 循环数据进行线性拟合，得到每循环生长量（growth per cycle）为 2.76 Å，截距为 −0.50 nm（R<sup>2</sup> = 0.99916），与初始成核延迟一致<sup>33,34</sup>。一旦成核发生，厚度便随循环数线性增长，符合类 ALD 行为<sup>33,34</sup>。图 2c 还给出了这些薄膜对应的原子组成。在所有情况下，B:N 化学计量比都接近 1:1，证实形成了 BN。碳含量始终低于 1 at%，表明薄膜纯度高。对于较薄的薄膜（5 循环和 10 循环），较高的表观 O 1s 比例主要来自下方的自然氧化层衬底而非污染。这一结论得到了生长前 XPS 分析的支持：通过比较沉积前的 O 1s/Si 2p 比值并将其反向应用于生长后的数据，这些较薄薄膜中的大部分 O 信号可归因于衬底<sup>35</sup>。对于较厚的薄膜（15 循环和 20 循环），O 1s 比例稳步下降，符合 Si 衬底信号预期衰减的规律。为确认 BN 层的本征纯度，我们检查了一个厚得多的薄膜（见补充图 S1）（**译者注**：补充材料未随本稿收录。），其中 Si 2p 衬底峰已不存在。该薄膜仅含 0.8 at% 的 C 和 1.8 at% 的 O，表明 PE 生长工艺可制备高纯度 BN。

在背面镀 Al 的 SiO<sub>2</sub>/Si(001) 衬底上生长后立即记录的原位 FTIR 光谱（图 2d）揭示了 a-BN 的振动特征。约 4 nm 和约 9 nm 的薄膜在 1367 cm<sup>−1</sup>（横向光学，transverse optical，TO，模式）和 1544 cm<sup>−1</sup>（纵向光学，longitudinal optical，LO，模式）处表现出两个宽吸收带，对应于非晶 sp<sup>2</sup> 键合 BN 中的面内 B–N 振动<sup>15,36</sup>，从而表明形成了 a-BN 网络。这些薄膜还表现出位于 3420 cm<sup>−1</sup> 的宽 N–H 伸缩带和位于 2522 cm<sup>−1</sup> 的 B–H 伸缩带<sup>37</sup>，这表明，尽管 Ar 等离子体能有效解离大部分 BZ 碎片，吸附层中并非所有 B–H 和 N–H 键都被去除；吹扫/抽空步骤也未能完全清除氢副产物，因而残留了含氢基团。

为了在宏观上确认非晶结构，我们对 PE 生长的薄膜进行了拉曼光谱测量，并与转移得到的 CVD 生长单层 h-BN 参比样品进行对照。h-BN 参比样品在 1370 cm<sup>−1</sup> 处表现出尖锐的峰，对应于特征的面内 E<sub>2g</sub> 振动模式（见补充图 S2）<sup>15,18</sup>。室温下约 48 nm 厚的 a-BN 薄膜则没有这一特征，其光谱与裸 SiO<sub>2</sub>/Si 背景无法区分。晶态特征的缺失证实了薄膜的完全非晶本质（图 2e）。

![图 2](imgs/nature-low-k-boron-nitride/fig2.png)

**图 2 | 室温 PE 生长沉积的 a-BN 薄膜的生长特性与键合结构。** (a) 在 SiO<sub>2</sub>/Si(001) 上以 20 循环、18 Torr·s BZ 剂量和 5 s Ar 等离子体脉冲生长的 a-BN 薄膜的高分辨 XPS B 1s 谱；(b) 对应的高分辨 XPS N 1s 谱。(c) 采用 18 Torr·s BZ 剂量和 5 s Ar 等离子体脉冲沉积时，薄膜厚度随循环数的变化及相应的 B、N、C、O 原子组成。每个数据点是相同条件下多个薄膜的平均值，误差棒代表标准差。(c) 中的直线为无加权线性拟合，y = a + bx，其中 y 为薄膜厚度，x 为循环数，a = −0.50 ± 0.08 nm，b = 0.276 ± 0.006 nm cycle<sup>−1</sup>，R<sup>2</sup> = 0.99916。(d) 采用 10 循环、18 Torr·s BZ 剂量和 Ar 等离子体脉冲生长的 a-BN 薄膜的 FTIR 光谱。9 nm（黑色）和 4 nm（绿色）薄膜分别采用 15 s 和 10 s 的等离子体时间获得。LO 和 TO 分别表示纵向光学和横向光学模式。(e) 室温下 48 nm 厚 a-BN 薄膜（采用 30 循环、18 Torr·s BZ 剂量和 20 s Ar 等离子体脉冲生长）的拉曼光谱，与转移到 SiO<sub>2</sub>（300 nm）/Si 衬底上的单层 h-BN 参比样品以及裸 SiO<sub>2</sub>/Si 衬底的对比。虚线标示 h-BN 的特征拉曼峰位置。源数据以 Source Data 文件提供。

### 薄膜结构与环境敏感性

我们进行了扫描透射电子显微镜（scanning transmission electron microscopy，STEM）和电子能量损失谱（electron energy loss spectroscopy，EELS）分析，以直接评估薄膜厚度与结构。首先，用一层薄的聚甲基丙烯酸甲酯（polymethyl methacrylate，PMMA）覆盖层保护 a-BN 样品（图 3a,b），以确保样品制备过程中的损伤最小。PMMA 覆盖层是在沉积后立即旋涂到薄膜上施加的，以减缓表面氧化和 BN 损失<sup>38</sup>。尽管在环形暗场扫描透射电子显微镜（annular dark-field scanning transmission electron microscopy，ADF-STEM）中其衬度与 BN 几乎无法区分，但 B EELS 面分布图（图 3b）显示出与 BN 薄膜区域相关的明显 K 边信号，B EELS 信号的线扫描轮廓跨越约 7.2 nm，半高全宽（full width at half maximum，FWHM）约为 4.4 nm。这一范围与根据 XPS 衰减估算的约 6.2 nm 厚度相当接近。尽管 XPS 厚度分析在超过约 5 nm 后常被认为不太可靠，但其准确性已通过在独立校准样品上的 X 射线反射率（X-ray reflectivity，XRR，见补充图 S3）和宏观光谱椭偏（见补充图 S4）交叉比对得到支持。这表明 STEM/EELS、XPS、XRR 和光谱椭偏给出了彼此一致的厚度值。EELS 观察到的厚度差异可能与从 PE 生长腔取出后的短暂环境暴露有关，这凸显了超薄 a-BN 的环境敏感性（见补充图 S5 和 S6）<sup>39,40</sup>。

为缓解 a-BN 薄膜的环境敏感性，我们发展了两种策略：延长 Ar 等离子体处理（最长 120 s），以及对沉积后薄膜进行 400 °C 真空退火。延长 Ar 等离子体使 Ar<sup>+</sup>/Ar* 离子通量能够穿透物理吸附的 BZ 多层膜，驱动开环、交联和深度脱氢（见下文）<sup>26,41,42</sup>。高能离子轰击进一步剥离残留的 B–H 和 N–H 键<sup>43</sup>，形成致密、接近化学计量比（B:N = 1:1）的 a-BN 网络，并提高其抵抗环境沾污的能力；这得到了以下结果的支持：XPS 中以 B–N/N–B 键合为主，拉曼光谱中没有晶态 h-BN 特征，以及 XRR 推导出的密度约为 1.99 g cm<sup>−3</sup>，与致密 a-BN 一致（见补充图 S7）。截面环形明场扫描透射电子显微镜（annular bright-field scanning transmission electron microscopy，ABF-STEM）图像（见补充图 S8）证实，20 s 和 60 s 等离子体处理的薄膜都表现出无法区分的完全非晶网络，且没有电子束改变的迹象。原子力显微镜（atomic force microscopy，AFM）形貌（补充图 S9）显示，20 s 和 60 s 等离子体薄膜的表面粗糙度几乎相同（约 0.22 nm 对约 0.23 nm），从而将界面极化降至最低，以支持高电学可靠性<sup>18,44</sup>。另一种方案是在生长后于 400 °C 真空退火 1 h，驱除氢并使初始生长后的薄膜致密化<sup>45</sup>。顺序 XPS 确认，这些处理限制了氧和外来碳的吸附，表明对于各自的处理方法，60 s 等离子体时间和 1 h 真空退火在测试条件中产生了最低的氧/碳吸附（见补充图 S10）。因此，延长等离子体暴露在室温 PE 生长工艺内提供了一条低热预算的稳定化途径，而生长后真空退火则提供了互补的热稳定化路径，可在施加外部保护层之前进一步稳定 BN 网络。

接下来，我们比较了 BN 的简便 PMMA 旋涂保护方法与直接在 BN 薄膜上方沉积金属的情况。这有助于深入了解为制备金属–绝缘体–金属（MIM）结构顶部接触而进行 Au 金属化时可能发生的薄膜厚度变化；这些结构是测量电容和提取介电常数所必需的。我们发现，获得具有最小 BN 氧化的良好 MIM 器件的关键步骤之一，是在从生长腔到电子束金属沉积腔的转移过程中使用丙酮作为转移介质<sup>46</sup>。具体做法是将新生长的 BN 薄膜在转移期间浸入高纯丙酮中，随后在流动 N<sub>2</sub> 下干燥，再送入电子束系统进行金属化，从而最大限度地减少环境氧化并保持薄膜纯度（见补充图 S11）。与直接暴露于空气（对未封盖 a-BN 薄膜而言是严苛的表面敏感处理条件）相比，丙酮辅助转移大幅抑制了转移过程中的氧和外来碳吸附。这一效果在 60 s 等离子体薄膜上最为显著：在丙酮中处理 20 min 后，接近化学计量比的 BN 组成基本得以保持，仅有少量碳掺入且氧吸附减少。这些结果表明，延长等离子体暴露与丙酮辅助转移相结合，可在金属化之前有效缓解环境敏感性。基于溅射的深度剖析证实，对于这些暴露的薄膜，C 1s 信号主要来自外来碳，而稳定的 O 1s 信号则贯穿整个薄膜厚度（见补充图 S12）。

随后，我们使用电子束蒸发仪将 Au 直接沉积到 a-BN 薄膜上，并用 STEM 和 EELS 对所得结构进行了分析（图 3c,d）。在 ADF-STEM 图像（图 3c）中，SiO<sub>2</sub>/Si(001) 衬底上方可以看到两个明显的层：自然 SiO<sub>2</sub> 和连续的 BN 薄膜。BN 内部的亮区表明 Au 发生了渗透，这与超薄 BN 局部变薄的现象一致<sup>18</sup>。元素 EELS 面分布确认了化学归属：硼局限在 BN 层内，硅通过信号衰减和 Si L 边特征勾勒出 SiO<sub>2</sub>/Si(001) 界面，衬底信号清晰可辨。B EELS 信号线扫描轮廓跨越约 4.3 nm，FWHM 约为 2.7 nm，与图 3a,b 中 PMMA 封装的样品相比明显减小。Au 金属化样品相对于 PMMA 封装样品所表现出的显著厚度减小，是高能电子束金属沉积工艺的物理后果<sup>47</sup>。在蒸发过程中，高能金原子轰击衬底，造成物理溅射和局部原子渗透进入非晶介电网络，在 ADF-STEM 中表现为亮 Z 衬度区域（图 3c）；而温和的 PMMA 旋涂则保留了真实的生长态厚度。这凸显了 Au 沉积造成的减薄效应，并强调了应对用于从电容测量确定介电常数的 MIM 器件进行截面 STEM 表征的重要性，而不是仅依赖器件制备前推断的薄膜厚度。对同一样品的 ABF-STEM 成像（图 3d）显示，约 2.7 nm 的 BN 层是非晶的，没有任何纳米晶 h-BN 畴的迹象，其非晶性质与下方约 2.1 nm 的 SiO<sub>2</sub> 相似。

我们对厚于 10 nm 的 BN 薄膜进行了 STEM 研究，以确定非晶性质是否延伸到更厚的薄膜。使用较厚的薄膜可以在从 MIM 器件测量确定介电常数时获得更高的准确性，因为厚度测量的相对不确定度 ΔT/T 更低<sup>48</sup>。薄膜厚度不确定度来源于在 ADF-STEM 中界定 BN 薄膜边界的准确性、EELS 的空间离域以及界面处的信号梯度，以及金属/BN 界面处的表面粗糙度<sup>49,50</sup>。这些因素在 STEM 成像中是一致的，因此较厚的薄膜可以得到更可靠的厚度测定，进而获得更准确的介电常数值。

随后，我们对用于介电常数测量的 MIM 样品进行了微观与光谱表征。ABF-STEM 成像（图 4a）显示，约 14 nm 厚的均匀 a-BN 层位于约 2.5 nm 厚的 SiO<sub>2</sub> 上方，二者均无可辨识的特征，符合非晶结构。对比薄膜的 XRR 分析（见补充图 S3c）证实了这一点，其密度为 1.93 g cm<sup>−3</sup>，落在 a-BN 的典型范围 1.7–2.1 g cm<sup>−3</sup> 内<sup>51</sup>，且表面原子级平滑，RMS 粗糙度约为 0.67 nm，进一步表明薄膜连续。通过对数标度 EELS 谱成像（图 4b）建立了直接的界面归属，该成像在截面上空间分辨了 B K 边（约 188 eV）、N K 边（约 401 eV）、O K 边（约 532 eV）和 Si L 边（约 99 eV）。SiO<sub>2</sub> 厚度由 Si L 边信号的衰减和特征形状共同确定，而 BN 厚度则由 B K 边的起始位置界定。这种对数标度分析能够可靠地提取厚度，并与比较不同等离子体持续时间的研究结果一致——在所有情况下都得到 a-BN，仅介电性能有细微变化。对 BN 区域的快速傅里叶变换（fast Fourier transform，FFT）分析（图 4c）只显示漫散射，没有衍射斑点，证实了薄膜的非晶性质<sup>16</sup>。总之，这些结果表明，厚于 10 nm 的 a-BN 薄膜在金属化后仍保持结构连续性和非晶特性，支持将其用于介电评估的 MIM 电容器结构。

![图 3](imgs/nature-low-k-boron-nitride/fig3.png)

**图 3 | 不同生长后处理条件下 PE 生长的 a-BN 薄膜的扫描透射电子显微镜（STEM）与电子能量损失谱（EELS）分析。** (a) 采用 18 Torr·s BZ 剂量和 5 s Ar 等离子体脉冲生长的 20 循环 PMMA 封装 a-BN 薄膜的 ADF-STEM 图像。左图为单独采集的伪彩色原子分辨率环形暗场 STEM（ADF-STEM）图像；右图为在进行 EELS 分析前立即采集的较低分辨率巡查图像，用于确定 EELS 面分布所选区域。表观分辨率的差异源于原子分辨率成像与 EELS 面分布所采用的空间采样和采集条件不同。(b) 取自 (a) 右图所示区域的 B EELS 元素面分布及其对应的线扫描轮廓。橙色箭头指示线轮廓方向。(c) 直接覆盖 Au 的 20 循环 a-BN 薄膜（24 Torr·s BZ 剂量、5 s Ar 等离子体脉冲）的 ADF-STEM 图像，附对应的 B 和 Si EELS 面分布、从 BN、SiO<sub>2</sub> 和 Si 区域采集的 EELS 谱，以及 B EELS 线扫描轮廓。橙色箭头指示线轮廓方向。(d) 同一金属化薄膜的环形明场 STEM（ABF-STEM）图像，显示 Au/BN/SiO<sub>2</sub>/Si 叠层以及测得的 BN（约 2.7 nm）和 SiO<sub>2</sub>（约 2.1 nm）厚度。源数据以 Source Data 文件提供。

![图 4](imgs/nature-low-k-boron-nitride/fig4.png)

**图 4 | 采用 18 Torr·s BZ 剂量和 20 s Ar 等离子体脉冲生长的 30 循环 a-BN 薄膜的结构与光谱表征，该样品即图 5 中的同一 MIM 样品。** (a) Au/a-BN/SiO<sub>2</sub>/Si(001) 叠层的环形明场扫描透射电子显微镜（ABF-STEM）图像，显示 Au 电极下方的 a-BN（约 14 nm）和 SiO<sub>2</sub>（约 2.5 nm）层。(b) 截面的对数标度电子能量损失谱（EELS）谱成像，空间分辨了 B、N、O 和 Si 信号。(c) 由 (a) 中高亮的 BN 区域矩形子集生成的快速傅里叶变换（FFT）图样，以及对应的实空间图像。源数据以 Source Data 文件提供。

### 介电性能与器件稳定性

在图 4 结构验证的基础上，我们对一整套经丙酮处理的 30 循环 MIM 电容器样品进行了电学评估（图 5）。为说明介电常数的提取过程，我们以 14 nm 的 a-BN 样品作为代表性基线。以 Cu 网形状的透射电子显微镜（TEM）栅格作为阴影掩模（图 5a,b）沉积 50 nm 厚的 Au 顶电极，无需光刻工艺即可形成图形清晰的电容器阵列。结合图 4a 确定的结构厚度——a-BN 约 14 nm、SiO<sub>2</sub> 约 2.5 nm——与测得的积累电容（53 µm × 53 µm 的 Au 焊盘约为 4.7 pF，见补充图 S13a），通过串联电容模型提取出 a-BN 的介电常数约为 2.94，其不确定度反映积累电容的变化（标称 14 nm）。该值与先前报道的 low-κ a-BN 介电材料一致<sup>15–19</sup>，凸显了其器件集成潜力。

为验证工艺的一致性，我们将电学表征扩展到较宽的厚度范围（约 14 nm 至约 48 nm）以及多种工艺条件。如图 5c 所示，介电常数在整个范围内保持相对稳定，对于 19.5 nm 的薄膜低至 2.78，证实本征介电响应基本上与薄膜厚度无关。为明确展示整个衬底上的器件间均匀性与工艺可靠性，我们将每种薄膜条件全部 40 个独立器件测量的统计分布汇总为相应的直方图（见补充图 S13b）。此外，60 s 等离子体薄膜的介电常数（约 2.88）与 20 s 等离子体薄膜（约 2.94）非常接近；而在 400 °C 下真空退火 1 h（47.5 nm 薄膜）则保持稳定的 κ（约 2.97），与其生长态（约 3.03）几乎相同。我们还考察了在 400 °C 衬底温度下直接采用相同 20 s 等离子体条件生长的 a-BN，以将生长过程中的热激活与室温 PE 生长路线进行比较（补充图 S14）。在空气中暴露 20 min 后，400 °C 生长的薄膜与室温未封盖薄膜相比显示出更低的碳氧吸附，表明 BN 网络的化学稳定性有所改善。它还保持了与室温薄膜相当的 low-κ 介电常数，并表现出稳健的击穿行为。这些结果表明，热激活可以进一步稳定 a-BN，同时保持其 low-κ 介电行为。相比之下，室温工艺在结合延长等离子体暴露、丙酮辅助转移以及金属化/封装后，为获得相当介电性能提供了一条热预算更低的路径。

为牢固确立材料的本征介电行为，我们评估了 100 kHz 至 1 MHz 频率范围内的介电常数（见补充图 S13c）。提取的 κ 值仅随频率增加出现轻微、缓慢的下降，这是标准的物理频散现象，即较慢的界面极化机制在较高频率下开始滞后<sup>52</sup>。这种稳定的频率响应证实，我们的测量准确捕获了 a-BN 网络的体相性质，而非低频界面极化引起的假象。图 5d 将我们的结果与文献中的 low-κ 介电材料数值进行了基准对比，以介电常数对报道生长温度的二维散点图呈现，薄膜厚度由颜色标度表示（数据来自补充表 S1），灰色点表示厚于 25 nm 的薄膜。我们的室温 a-BN 在可接受的厚度范围（<25 nm）内实现了有竞争力的 κ 值，同时所需热预算（25 °C）是迄今报道中最低的，凸显了其作为低热预算 low-κ 介电材料的潜力。

电流密度–电压特性（图 5e）证明了高电学可靠性：47.5 nm 薄膜在约 21 V 下表现出约 4.4 MV/cm 的击穿场强，附带的光学显微图像直观证实了薄膜在击穿前的物理强度。这一性能与先前在显著更高温度（通常 >300 °C）下生长的 a-BN 薄膜相比具有很强的竞争力<sup>18</sup>。为评估长期器件级稳定性，我们进一步考察了采用 60 s 等离子体 a-BN 薄膜制备的封盖 Au/a-BN/SiO<sub>2</sub>/Si(001) MIM 结构在环境条件下存放两个月后的表现（补充图 S15）。截面 ABF-STEM 证实 BN/SiO<sub>2</sub>/Si 叠层结构保持完整，无明显退化或分层。100 kHz 下的电容–电压（C-V）响应与击穿特性在实验不确定度范围内基本不变，表明受保护的器件结构在环境存放两个月后仍保持其介电功能。这一区别很重要，因为未封盖的 a-BN 样品考察的是严苛的表面敏感处理条件，而 MIM 器件基于延长等离子体处理的 a-BN 薄膜，并进一步受到丙酮辅助转移和 Au 金属化的保护。

![图 5](imgs/nature-low-k-boron-nitride/fig5.png)

**图 5 | 基于室温 PE 生长 a-BN 薄膜的 MIM 电容器的制备与电学评估。** (a) 使用 Cu 网 TEM 栅格作为阴影掩模、通过电子束蒸发沉积图案化 Au 电极的制备工艺示意图。(b) 所得电极阵列的光学图像。(c) 在 100 kHz 下测得的 20 s 等离子体、60 s 等离子体以及真空退火 20 s 等离子体 a-BN 薄膜的介电常数随薄膜厚度的变化，并附同一样品（47.5 nm）在生长后真空退火前后的对比。数据点代表每种实验条件下 40 个独立器件测量的平均介电常数，误差棒表示标准差。(d) low-κ 介电材料的介电常数与报道生长温度的二维散点图，薄膜厚度由颜色标度表示，黑色为文献中的 low-κ 介电材料，红色为本工作的 a-BN。所有数据点均取自补充表 S1。对于报道了两个生长温度的材料（例如 p-HSQ），采用较高的温度；对于介电常数给出范围的材料（例如 N-FSG），选取所报道的最低 κ 值。灰色点对应于厚于 25 nm 的薄膜。(e) 约 47.5 nm a-BN 薄膜的电流密度–电压特性。插图显示击穿事件前后电极焊盘的光学显微镜图像。源数据以 Source Data 文件提供。

### BZ 剂量与等离子体条件对生长的影响

为了更详细地理解 PE 生长机制，我们研究了多种条件，结果如图 6 所示。图 6a 显示了 300 mTorr 下每循环生长量（GPC）随 BZ 剂量的变化。当剂量超过约 18 Torr·s 后，GPC 达到约 0.25 nm/cycle 的平台。在降低的压力下输送相同的 18 Torr·s 剂量会降低 GPC：200 mTorr 下约为 0.14 nm/cycle，100 mTorr 下约为 0.084 nm/cycle。这种强烈的压力依赖性表明，25 °C 下 BZ 的吸附主要是物理且可逆的，受前驱体过压控制。约 0.25–0.3 nm/cycle 的平台值与先前在较高温度下进行 BN 电子增强 ALD 的报道密切吻合（100 °C 下每循环约 3.2 Å）<sup>26</sup>。我们通过将剂量后的抽空时间从标准的 5 s 延长到 10、30、40 或 60 s 来研究其影响（图 6b）。薄膜厚度从约 3.7 nm（5 s）系统地下降到约 2.0 nm（10 s）、约 0.8 nm（30 s），并进一步降至约 0.4 nm（40 s）。在 60 s 抽空后，未检测到 BN，表明 BZ 在低于 0.5 mTorr 的压力下可以完全脱附。这些结果表明 BZ 的吸附较弱且可逆。

将 Ar 等离子体脉冲从 2 s 变化到 60 s（图 6c）显示，厚度在约 20 s 之前快速增加，之后生长饱和。具体而言，2 s 等离子体给出约 1.0 nm，5 s 约 2.2 nm，10 s 约 3.5–3.7 nm，20 s 约 8.4 nm。超过这一点后，额外的暴露仅产生微小变化：30 s 为约 9.1 nm，40 s 为 8.0–9.5 nm，50–60 s 为 7.7–8.2 nm。5 s 等离子体对应于约 0.22 nm/cycle，与图 6a 中观察到的 GPC 一致。这里观察到的厚度增加实际上反映的是预吸附前驱体多层膜内部的转化深度，而不是吸附量的增加。在室温和我们标准的 18 Torr·s 剂量下，BZ 会凝聚成相对较厚的物理吸附态。如所提出的分子路径（补充图 S16）所示，较短的等离子体暴露提供有限的 Ar<sup>+</sup>/Ar* 离子通量，仅与物理吸附 BZ 层的浅表区域发生部分反应。由于这些部分脱氢和开环的物种不能形成稳定的网络，它们会在随后的吹扫和抽空步骤中被去除，导致薄膜较薄。相反，延长的等离子体暴露驱动连续不断的 Ar<sup>+</sup>/Ar* 通量深入到整个物理吸附体积中，实现完全开环和大量交联（补充图 S16）。这将整个凝聚层转化为稳定的 a-BN 网络，使厚度在全部凝聚层深度被消耗后达到饱和。

等离子体步骤的必要性通过零等离子体功率的对照实验得到确认，该实验未产生 BN 沉积（图 6d）。当等离子体功率在 225 至 400 W 之间变化时，GPC 保持在 0.20–0.25 nm/cycle 范围内，表明在引发阈值以上对功率几乎没有依赖性。这种不敏感性说明，一旦提供了足够的 Ar<sup>+</sup>/Ar* 通量，吸附 BZ 的解离与转化即告完成。在特定的剂量和吹扫条件下——300 mTorr 下 18 Torr·s 的 BZ 暴露，随后 10 s Ar 吹扫和 5 s 抽空——10 循环后获得的生长态厚度约 3.5 nm（图 6c），与单个吸附 BN 单层预期的 GPC（约 3.3 Å）密切吻合<sup>26</sup>。该值也与 h-BN 的层间距 c/2 = 3.329 Å 一致<sup>53</sup>。当 Ar 等离子体脉冲延长到 20–60 s 时，整个物理吸附体积（超过一个单层当量的 BZ）都转化为稳定的 a-BN 网络，薄膜生长在约 8 nm 处趋于平台。通过平衡 BZ 吸附（经由剂量、压力、吹扫和抽空）与等离子体驱动的转化，可以实现对最终 a-BN 厚度的精确控制。

![图 6](imgs/nature-low-k-boron-nitride/fig6.png)

**图 6 | 室温 PE 生长 a-BN 的生长行为与可逆多层吸附的证据。** 每个数据点是相同条件下多个薄膜的平均值。除非另有说明，所有数据点均代表 300 mTorr，误差棒表示标准差。(a) 中 100 mTorr 和 (d) 中 400 W 的误差棒小于对应数据点；(b) 中 60 s 数据点的数值和标准差均为零。(a) 300 mTorr 下每循环生长量（GPC）随环硼氮烷（BZ）剂量的变化，并给出 200 mTorr（★）和 100 mTorr（◆）的对比；所有薄膜均采用 20 循环和 5 s Ar 等离子体脉冲沉积。(b) 在 10 循环、18 Torr·s BZ 剂量、10 s Ar 吹扫和 10 s Ar 等离子体脉冲条件下，薄膜厚度随 BZ 剂量后抽空时间的变化。(c) 在 10 循环、18 Torr·s BZ 剂量、10 s Ar 吹扫和 5 s 抽空条件下，厚度随 Ar 等离子体时间的变化。(d) 在 20 循环、18 Torr·s BZ 剂量和 5 s Ar 等离子体脉冲条件下生长的薄膜，其 GPC 随 Ar 等离子体功率的变化。源数据以 Source Data 文件提供。

### 介电集成的考量与前景

尽管本工作在实现 low-κ a-BN 的室温 PE 生长方面取得了明确进展，但在超薄厚度极限下准确测定介电性能以及进行可靠的介电评估方面，仍存在一些重要考量。特别是，对于薄于约 5 nm 的薄膜，其介电常数值应谨慎解读，因为在这一尺度上准确测定厚度十分困难。仅靠 STEM 成像无法分辨 BN/SiO<sub>2</sub> 界面，因为二者的非晶结构相似；尽管 EELS 提供了互补信息，但离域效应和可能的聚焦离子束（focused ion beam，FIB）对准偏差限制了边界的锐利度<sup>49,54</sup>。这意味着在 5 nm 以下区间报道的 κ 值带有显著的不确定度。同样重要的是要考虑金属化过程中的材料损失，这强调了需要直接通过 STEM 从完成后的 MIM 器件中测定厚度，而不是仅依赖金属化前的测量。

环境敏感性仍是生长态室温薄膜的主要挑战。然而，本文结果表明，通过延长等离子体暴露、热稳定化和受保护转移，可以改善薄膜稳定性。将 Ar 等离子体持续时间延长到 60 s 可促进 a-BN 网络更深程度的脱氢和致密化，而生长后在 400 °C 真空退火则提供了互补的热稳定化途径。此外，丙酮辅助转移减少了处理过程中与环境中水分和空气污染物的直接接触，从而在金属化之前抑制氧化和外来碳吸附。借助这些结构与保护方法，提取的 κ 值范围从约 19.5 nm 薄膜的 2.78 到约 47.5 nm 薄膜的 3.08，与文献中 low-κ 介电材料的基准相比具有优势。约 4.4 MV/cm 的介电击穿场强进一步证实了室温 PE 生长薄膜的电学可靠性。未来的进展将取决于改进超薄层的厚度计量以及进一步完善封装与金属化方案，但本结果已将 a-BN 的室温 PE 生长确立为通往 low-κ 介电集成的一条有前景的材料/工艺路径。

综上所述，本工作证明了以 BZ 为前驱体、在室温下 PE 生长化学计量比 low-κ a-BN 薄膜的可行性。原位 XPS 证实了接近理想的 1:1 B:N 化学计量比，以及极少的碳或氧杂质（即使在较厚薄膜中也低于 2 at%）；原位 FTIR 则通过特征的面内 B–N 振动模式确认了 a-BN 网络的形成。拉曼、STEM、EELS、XRR 和 AFM 的结构验证表明，a-BN 薄膜为非晶、连续、致密且平滑，各技术测定的厚度一致。虽然超薄薄膜对环境暴露和金属化诱导的减薄高度敏感，但我们发展了稳定化策略，包括延长 Ar 等离子体暴露和生长后在 400 °C 真空退火，这些策略驱动深度脱氢和致密化，从而提高抵抗环境退化的能力。利用丙酮辅助转移和直接制备 MIM 电容器，我们提取出低至约 2.78 的介电常数（约 19.5 nm 薄膜），并展示了约 4.4 MV/cm 的稳健击穿场强，与已报道的数值良好吻合。封盖的 MIM 器件在环境存放两个月后仍保持其电容和击穿响应。进一步的生长分析表明，BZ 吸附与等离子体驱动的转化能够实现精确的亚纳米级逐循环控制。

重要的是要区分介电材料的认证与完整 BEOL 互连模块的认证。本工作解决的是前者，即建立一种能够在代表介电集成的氧化物表面上直接制备致密、化学计量比、非晶 low-κ a-BN 的室温等离子体工艺。在传统的双大马士革工艺中，low-κ 介电材料在通孔形成、阻挡层沉积、Cu 金属化和化学机械抛光之前，沉积到介电盖层或刻蚀停止层上。因此，本文研究的介电/氧化物界面代表了 BEOL 加工的沉积阶段。完整互连结构的认证，包括图案化 Cu 线、扩散阻挡性能、CMP 兼容性、机械可靠性和电迁移，需要专用的互连测试结构，代表了技术集成的下一阶段。

## 方法

### 衬底制备

a-BN 薄膜沉积在从 n 型 Si(001) 晶圆（厚 381 µm，电阻率 <0.005 Ω·cm，单面抛光）切割出的 15 × 15 mm<sup>2</sup> 样片上，样片带有自然氧化层。装载前，每个样片先在丙酮中超声处理，随后在异丙醇中超声处理（各 10 min），然后在氮气下吹干。对于原位 FTIR 光谱，使用双面抛光、高电阻率（>20 Ω·cm）的 Si(001) 晶圆（厚 625 µm），带有自然氧化层。经过相同的溶剂清洗后，在一面溅射约 500 nm 厚的 Al 层（PVD75，Kurt J. Lesker），作为背面反射镜，使红外光束能够穿过 a-BN 和 Si，从 Al 反射后再次穿过薄膜，从而增强超薄薄膜的吸光度信号<sup>55</sup>。对于拉曼光谱，使用带有 300 nm 热生长 SiO<sub>2</sub> 层的 Si(001) 晶圆。

### PE 生长腔体与气体输送

所有沉积均在定制的 PE 生长反应器中完成（直径 320 mm，高 79 mm），该反应器配备一个已在别处描述过的 CCP 源<sup>55</sup>。腔体抽真空至约 3 × 10<sup>−7</sup> Torr 的本底压力。Ar 用作吹扫、等离子体和载气，通过质量流量控制器以 750 SCCM 的流量输送，吹扫和等离子体步骤均如此。环硼氮烷（B<sub>3</sub>N<sub>3</sub>H<sub>6</sub>，99.5%，Gelest）盛放在不锈钢鼓泡瓶中，由循环冷水机维持在 −5 °C，以获得稳定的蒸气压（约 60 Torr）并尽量减少热分解。气动阀控制 BZ 的输送，将前驱体蒸气引入腔体，直至达到约 300 mTorr 的目标剂量压力。射频（RF）顶电极（直径 150 mm，阳极氧化铝）通过阻抗匹配网络在 100 MHz 下驱动（通常为 225 W），而衬底托架（底电极）接地。衬底温度使用用 Torr Seal 固定的 K 型热电偶直接在 SiO<sub>2</sub>/Si(001) 衬底上监测。在 Ar 等离子体暴露期间持续监测，记录到温度相对于约 25 °C 基线波动小于 1 °C，证实了标准室温 PE 生长实验的室温生长条件。对于 400 °C 生长对照实验，衬底在真空中加热至 400 °C 并在目标温度稳定后，再进行相同的 BZ 剂量和 Ar 等离子体序列。

### a-BN PE 生长工艺

将 SiO<sub>2</sub>/Si(001) 衬底装入 PE 生长腔后，所有衬底均进行 4 min 的原位 Ar 等离子体清洗（750 SCCM Ar，300 mTorr，400 W RF，100 MHz），以去除外来碳。FTIR 衬底随后在不破真空的情况下采集背景扫描。所有样品均在 10<sup>−7</sup> Torr 以下转移到 X 射线光电子能谱仪，进行生长前普查和高分辨扫描，以建立基线元素组成和 Si 2p 强度。除非另有说明，所有 a-BN 薄膜均在室温下通过重复四步 PE 生长循环沉积（图 1b）。第一步，将 BZ 蒸气引入腔体，直至达到剂量压力（通常为 300 mTorr），并保持规定的时间，得到以 Torr·s 表示的暴露量（例如，300 mTorr 保持 60 s 对应 18 Torr·s 剂量）。前驱体剂量之后，用 Ar 以 100 SCCM 吹扫腔体 10 s，然后用涡轮分子泵抽空至 0.5 mTorr 以下保持 5 s。原位四极杆质谱仪确认，在点燃等离子体之前 BZ 分压已降至 10<sup>−8</sup> Torr 以下。接着，以 750 SCCM 通入 Ar 重新建立 300 mTorr，并对 CCP 施加约 225 W、100 MHz 的 RF 等离子体功率 5 s；另有实验探索了 5–120 s 的脉冲。对于 400 °C 生长对照样品，在将衬底维持在 400 °C 的条件下执行相同的 PE 生长序列，并使用与相应室温对比实验相同的 20 s Ar 等离子体条件。除非另有说明，所有实验均使用相同的等离子体功率。高能 Ar 物种使吸附的 BZ 碎裂，打断 B–H 和 N–H 键，并驱动非晶 B–N 网络的形成。最后，等离子体步骤之后进行第二次 Ar 吹扫（100 SCCM，300 mTorr）12 s，并抽空 8 s 至 0.5 mTorr 以下，以去除 H<sub>2</sub>、NH<sub>x</sub> 和 B<sub>x</sub>N<sub>y</sub> 等挥发性反应副产物。所得 BN 随后可进行下一个 BZ 剂量循环。该循环重复 5–80 次，具体取决于所需的薄膜厚度。我们系统地改变了等离子体功率、BZ 剂量压力/时间以及步骤之间的延迟时间，以展示自限制生长、覆盖均匀性以及潜在多层吸附的作用。

### 原位表征

PE 生长腔通过维持在约 1 × 10<sup>−7</sup> Torr 的超高真空（UHV）传输管线直接连接到 Physical Electronics PHI 5600 XPS 系统（单色 Mg Kα，1253 eV）。薄膜完全沉积后，样品再次在 UHV 下转移到 XPS 进行元素组成、键合环境和厚度分析。高分辨 XPS 谱针对 B 1s、N 1s、C 1s、O 1s 和 Si 2p。C 1s 峰手动校准到 284.8 eV 以校正荷电位移，所有其他芯能级相应调整。如果生长态薄膜的 C 1s 信号非常弱，则将样品留在传输管线中 12–24 h 以在表面积累外来碳，然后再次进行峰位确定。原子浓度使用已建立的灵敏度因子计算。薄膜厚度由 Si 2p 信号衰减估算，其中 BN 中 Si 2p 电子的非弹性平均自由程 λ<sub>Si2p</sub><sup>BN</sup> 取 2.5 nm<sup>56</sup>。

原位 FTIR 光谱在背面镀 Al 的 SiO<sub>2</sub>/Si(001) 衬底上进行，以在不破真空的情况下探测键合结构。Thermo Scientific iS50 光谱仪将红外光束（4000–400 cm<sup>−1</sup>）通过 CaF<sub>2</sub> 入射窗口导入腔体，由焦距 40 mm 的抛物面镜以 73° 入射角聚焦到样品上。光束穿过 a-BN/SiO<sub>2</sub> 层，从沉积在 SiO<sub>2</sub>/Si(001) 背面的铝层反射，再经第二组抛物面镜重新聚焦，到达汞镉碲（MCT-A）探测器。光谱（256 次扫描，分辨率 4 cm<sup>−1</sup>）以吸光度单位记录，并参考在原位 Ar 等离子体清洗后立即在镀 Al 衬底上采集的背景。

### 非原位表征

为进一步评估 a-BN 薄膜的非晶性质，使用配备绿色激光的 Renishaw InVia Reflex 拉曼光谱仪进行拉曼光谱测量。作为对比，将通过 CVD 在 Cu 箔上生长的单层 h-BN 薄膜湿法转移到 SiO<sub>2</sub>（300 nm）/Si 衬底上。对于拉曼测量，所有薄膜均在 SiO<sub>2</sub>（300 nm）/Si 衬底上测量，以尽量减少衬底干扰，光谱采集采用 10 s 曝光时间和 50 次累加。薄膜厚度、密度和粗糙度使用 Rigaku Ultima IV 衍射仪以 Cu Kα 源（λ = 1.5418 Å）在平行束模式（40 kV，44 mA）下测量。XRR 扫描（2θ = 0.1°–4.5°，步长 0.02°）在 GenX（Parratt 形式）中使用 Si/SiO<sub>2</sub>/BN 多层拟合模型进行建模，以提取结构参数。样品从反应器取出后短暂暴露于空气，并立即安装进行 XRR 测量，以确认薄膜连续性和密度。额外的无损大面积厚度测绘通过光谱椭偏（iSE，J.A. Woollam）进行。椭偏数据使用 Cauchy 色散模型（k = 0，A = 1.561，B = 0.00858，C = 0）基于 Si 衬底、固定 2 nm 自然 SiO<sub>2</sub> 层和拟合的 a-BN 薄膜的层叠结构进行拟合。表面形貌使用原子力显微镜（NX10，Park Systems）评估。扫描在 0.5 µm × 0.5 µm 区域上以 1 Hz 扫描速率在轻敲模式下采集，使用硅探针（PPP-NCHR，Nanosensors），标称共振频率 330 kHz，力常数 42 N/m。除原位 XPS 分析外，还使用 VersaProbe4 X 射线光电子能谱仪进行了非原位深度剖析 XPS。氩气团簇离子束（GCIB）溅射在交替的加速电压（2 kV 至 5 kV）和不同的溅射间隔下进行。

对于 PMMA 封装样品（图 3a），PE 生长后将生长态 a-BN 薄膜以 4500 rpm 旋涂 60 s 覆盖一层薄的 PMMA 层（8 wt% 溶于苯甲醚，495k 分子量），随后在 150 °C 下热固化 2 h，以确保薄膜形成均匀并稳定。薄片样品使用 ThermoFisher Scios 双束聚焦离子束–扫描电子显微镜（FIB-SEM）制备，Ga 离子束加速电压为 30 kV，束流范围为 0.1 nA 至 7 nA。ABF-STEM 和 ADF-STEM 成像在配备探针校正器的 JEOL NEOARM 显微镜上进行，加速电压 200 kV，平均束流 15 µA。所有成像均使用 4 µs 的驻留时间。EELS 测量在同一台 JEOL NEOARM 系统上进行，配备 Gatan GIF Quantum 965 光谱仪和 Quantum 直接电子探测 MerlinEELS 探测器，工作电压 200 kV，束流 15 µA，探测器长度 3 cm。采集谱的背景扣除在 FIJI 中使用 Cornell Spectrum Imager 插件完成。MIM 电容器通过电子束蒸发将 50 nm Au 顶电极沉积到 a-BN/SiO<sub>2</sub>/Si(001) 叠层上形成（PVD75，Kurt J. Lesker）。PE 生长后立即将薄膜浸入丙酮中 20 min，并在 N<sub>2</sub> 下干燥，以尽量减少环境沾污。金在约 1 × 10<sup>−4</sup> Torr 的本底压力下使用 1000 V 电子束源以 0.5 s 功率斜坡沉积：前 5 nm 以 0.1 Å/s 沉积，随后 45 nm 以 0.5 Å/s 沉积。方形电极（边长 53 µm）使用 TEM 栅格定义。

所有电学测量均在室温环境条件下进行。C-V 扫频使用 Keithley 4200A-SCS 参数分析仪在 100 kHz、500 kHz 和 1 MHz 下记录，采用并联等效电路模型。直流（DC）偏压从 −6 V 到 +5 V 以 0.1 V 步长施加，所得 C-V 曲线用于提取积累电容以计算介电常数。击穿电压特性使用 Keithley 2400 SourceMeter 测量。DC 偏压以 0.3 V 步长扫描直至发生介电击穿，起始和终止电压根据薄膜厚度调整。所有测量均使用 1 mA 的顺从电流限值。电流密度基于 53 µm × 53 µm 的 Au 焊盘计算。为评估热稳定性及其对介电性能的影响，样品在初始 C-V 测量后放回主腔体，在真空中进行 400 °C、1 h 的退火步骤，随后进行后续电学表征。

## 数据可用性

本研究产生的数据提供在补充信息和 Source Data 文件中。源数据随本文提供。

## 参考文献

（按原文保留英文与编号）

1. Kaya, O. et al. Amorphous boron nitride as an ultrathin copper diffusion barrier for advanced interconnects. Preprint at https://arxiv.org/abs/2402.01251 (2024).
2. King, S. W. Dielectric barrier, etch stop, and metal capping materials for state of the art and beyond metal interconnects. ECS J. Solid State Sci. Technol. 4, N3029 (2014).
3. Sattari-Esfahlan, S. M. et al. Amorphous boron nitride: synthesis, properties and device application. Nano Converg. 12, 22 (2025).
4. Akinwande, D. et al. Graphene and two-dimensional materials for silicon technology. Nature 573, 507–518 (2019).
5. Wu, Q. The parasitic capacitance considerations of metal interconnects in sub 10 nm era. J. Phys. Conf. Ser. 2711, 012013 (2024).
6. Shamiryan, D., Abell, T., Iacopi, F. & Maex, K. Low-k dielectric materials. Mater. Today 7, 34–39 (2004).
7. Hong, N. et al. The evolution of organosilicon precursors for low-k interlayer dielectric fabrication driven by integration challenges. Materials 14, 4827 (2021).
8. International Roadmap for Devices and Systems 2017 Edition. (2017).
9. Nguyen, S. V. et al. Novel low k dielectric materials for nano device interconnect technology. In Proc. 2020 International Symposium on VLSI Technology, Systems and Applications (VLSI-TSA) 117–118 (2020). https://doi.org/10.1109/VLSI-TSA48913.2020.9203631
10. Wei, B. J., Cheng, Y. L., Wang, Y. L., Lu, F. H. & Shih, H. C. Dielectric properties of high-density-plasma fluorinated-silicate glass by doping nitrogen. J. Vac. Sci. Technol. A 26, 481–484 (2008).
11. Cheng, Y. L. et al. Characterization and reliability of low dielectric constant fluorosilicate glass and silicon rich oxide process for deep sub-micron device application. Thin Solid Films 398–399, 533–538 (2001).
12. Chang, T. C., Tsai, T. M., Liu, P. T., Chen, C. W. & Tseng, T. Y. Study on the effect of electron beam curing on low-K porous organosilicate glass (OSG) material. Thin Solid Films 469–470, 383–387 (2004).
13. Rasadujjaman, M. et al. Analytical study of porous organosilicate glass films prepared from mixtures of 1,3,5- and 1,3-alkoxysilylbenzenes. Materials 14, 1881 (2021).
14. Laturia, A., Van de Put, M. L. & Vandenberghe, W. G. Dielectric properties of hexagonal boron nitride and transition metal dichalcogenides: from monolayer to bulk. npj 2D Mater. Appl 2, 6 (2018).
15. Hong, S. et al. Ultralow-dielectric-constant amorphous boron nitride. Nature 582, 511–514 (2020).
16. Sattari-Esfahlan, S. M. et al. Low-temperature direct growth of amorphous boron nitride films for high-performance nanoelectronic device applications. ACS Appl. Mater. Interfaces 15, 7274–7281 (2023).
17. Sohn, I., Choi, T., Kim, J. & Kim, H. Ultra low-k properties of atomic layer deposited amorphous boron nitride for futuristic inter metal dielectric. In Proc. 2024 IEEE International Interconnect Technology Conference (IITC) 1–3 (2024). https://doi.org/10.1109/IITC61274.2024.10732073
18. Chen, C. Y. et al. Tailoring amorphous boron nitride for high-performance two-dimensional electronics. Nat. Commun. 15, 4016 (2024).
19. Lin, C.-M. et al. Ultralow-k amorphous boron nitride based on hexagonal ring stacking framework for 300 mm silicon technology platform. Adv. Mater. Technol. 7, 2200022 (2022).
20. Xu, H. et al. Recent advances in chemical vapor deposition of hexagonal boron nitride on insulating substrates. Nanomaterials 15, 1059 (2025).
21. Yeon, C. et al. Tertiary alkyl halides as growth activator and inhibitor for novel atomic layer deposition of low resistive titanium nitride. AIP Adv. 11, 015218 (2021).
22. Cremers, V., Puurunen, R. L. & Dendooven, J. Conformality in atomic layer deposition: current status overview of analysis and modelling. Appl. Phys. Rev. 6, 021302 (2019).
23. Marchionni, D., Basak, S., Khodadadi, A. N., Marrocchi, A. & Vaccaro, L. Synthesis and applications of organic borazine materials. Adv. Funct. Mater. 33, 2303635 (2023).
24. Sutorius, A. et al. Understanding vapor phase growth of hexagonal boron nitride. Nanoscale 16, 15782–15792 (2024).
25. Yamamoto, M. et al. Low-temperature direct synthesis of multi-layered h-BN without catalysts by inductively coupled plasma-enhanced chemical vapor deposition. ACS Omega 8, 5497–5505 (2023).
26. Sprenger, J. K. et al. Electron-enhanced atomic layer deposition of boron nitride thin films at room temperature and 100 °C. J. Phys. Chem. C 122, 9455–9464 (2018).
27. Egbeyemi, O. I. Designing low-temperature plasma-enhanced chemistries for conformal etch-stop layer deposition in advanced FinFET structures. World J. Adv. Res. Rev. 21, 2094–2113 (2024).
28. Park, H. et al. Large-scale synthesis of uniform hexagonal boron nitride films by plasma-enhanced atomic layer deposition. Sci. Rep. 7, 40091 (2017).
29. Vallée, C. et al. Plasma deposition—Impact of ions in plasma enhanced chemical vapor deposition, plasma enhanced atomic layer deposition, and applications to area selective deposition. J. Vac. Sci. Technol. A 38, 033007 (2020).
30. Kim, G. et al. Growth of high-crystalline, single-layer hexagonal boron nitride on recyclable platinum foil. Nano Lett. 13, 1834–1839 (2013).
31. Shen, T., Liu, S., Yan, W. & Wang, J. Highly efficient preparation of hexagonal boron nitride by direct microwave heating for dye removal. J. Mater. Sci. 54, 8852–8859 (2019).
32. Das, A., Yadav, V., Krishnamurthy, C. V. & Jaiswal, M. Percolative proton transport in hexagonal boron nitride membranes with edge-functionalization. Nanoscale Adv. 5, 4901–4910 (2023).
33. Keller, B. D. et al. Process control of atomic layer deposition molybdenum oxide nucleation and sulfidation to large-area MoS2 monolayers. Chem. Mater. 29, 2024–2032 (2017).
34. Schmitt, P. et al. Influence of substrate materials on nucleation and properties of iridium thin films grown by ALD. Coatings 11, 173 (2021).
35. Cumpson, P. J. The Thickogram: a method for easy film thickness measurement in XPS. Surf. Interface Anal. 29, 403–406 (2000).
36. Plass, M. F., Fukarek, W., Mändl, S. & Möller, W. Phase identification of boron nitride thin films by polarized infrared reflection spectroscopy. Appl. Phys. Lett. 69, 46–48 (1996).
37. Parker, S. F. Complete assignment of the vibrational spectra of borazine: the inorganic benzene. RSC Adv. 8, 23875–23880 (2018).
38. Schranghamer, T. F., Sharma, M., Singh, R. & Das, S. Review and comparison of layer transfer methods for two-dimensional materials for emerging applications. Chem. Soc. Rev. 50, 11032–11054 (2021).
39. Arnold, C. L. et al. Composition, dielectric breakdown, and bandgap of ultra-thin amorphous boron oxynitride produced by magnetron sputtering. Vacuum 188, 110211 (2021).
40. Quan, H. et al. Stability to moisture of hexagonal boron nitride films deposited on silicon by RF magnetron sputtering. Thin Solid Films 642, 90–95 (2017).
41. Moussa, G. et al. Nanostructured boron nitride: from molecular design to hydrogen storage application. Inorganics 2, 396–409 (2014).
42. Bernard, S. & Miele, P. Polymer-derived boron nitride: a review on the chemistry, shaping and ceramic conversion of borazine derivatives. Materials 7, 7436–7459 (2014).
43. Hess, D. W. Plasma-enhanced CVD: Oxides, nitrides, transition metals, and transition metal silicides. J. Vac. Sci. Technol. A 2, 244–252 (1984).
44. Song, G., Wang, Y. & Tan, D. Q. A review of surface roughness impact on dielectric film properties. IET Nanodielectr. 5, 1–23 (2022).
45. Duncan, T. M., Levy, R. A., Gallagher, P. K. & Walsh, M. W. Jr. Structural characterization of boron nitride films. J. Appl. Phys. 64, 2990–2994 (1988).
46. Shah, S. K., Bhattarai, G. & Bhattarai, A. Acetone as a modulator of surfactant behavior in mixed solvents: surface tension, viscosity, and micellization. J. Nepal Chem. Soc. 45, 39–47 (2025).
47. Zhang, G. et al. Extensive penetration of evaporated electrode metals into fullerene films: intercalated metal nanostructures and influence on device architecture. ACS Appl. Mater. Interfaces 7, 25247–25258 (2015).
48. Gramse, G., Casuso, I., Toset, J., Fumagalli, L. & Gomila, G. Quantitative dielectric constant measurement of thin films by DC electrostatic force microscopy. Nanotechnology 20, 395702 (2009).
49. Egerton, R. F. Limits to the spatial, energy and momentum resolution of electron energy-loss spectroscopy. Ultramicroscopy 107, 575–586 (2007).
50. Diebold, A. et al. Thin dielectric film thickness determination by advanced transmission electron microscopy. Microanal 9, 493–508 (2003).
51. Arya, S. P. S. & D’Amico, A. Preparation, properties and applications of boron nitride thin films. Thin Solid Films 157, 267–282 (1988).
52. Tao, J. et al. Extrinsic and intrinsic frequency dispersion of high-k materials in capacitance-voltage measurements. Materials 5, 1005–1032 (2012).
53. Kurdyumov, A. V., Solozhenko, V. L. & Zelyavski, W. B. Lattice parameters of boron nitride polymorphous modifications as a function of their crystal-structure perfection. J. Appl. Crystallogr. 28, 540–545 (1995).
54. Venkatraman, K., Rez, P., March, K. & Crozier, P. A. The influence of surfaces and interfaces on high spatial resolution vibrational EELS from SiO2. Microscopy 67, i14–i23 (2018).
55. Johnson, S. M. et al. Plasma enhanced atomic layer deposition of silicon nitride and silicon carbonitride using a single source precursor and different plasmas. J. Vac. Sci. Technol. A 43, 032409 (2025).
56. Shinotsuka, H., Tanuma, S., Powell, C. J. & Penn, D. R. Calculations of electron inelastic mean free paths. XII. Data for 42 inorganic compounds over the 50 eV to 200 keV range with the full Penn algorithm. Surf. Interface Anal. 51, 427–457 (2018).

## 致谢

我们感谢德克萨斯材料研究所（Texas Materials Institute）提供的设施使用。

## 作者贡献

D.K. 构思并领导了本研究，完成了实验与分析，绘制了图件，并撰写了稿件。M.R. 参与了薄膜沉积、XPS、XRR、电学表征和成像分析。K.C.M. 和 X.Z. 采集并分析了 TEM 和 EELS 数据，并准备了相关图件和文字。A.P. 参与了 XRR 和 C-V 分析。J.D.G. 支持了设备准备、维护和沉积实验。J.C. 提供了实验系统和工艺支持。S.G.-P. 开发了 LabVIEW 控制软件和前驱体输送系统。H.L. 参与数据整理、分析和监督。P.V. 和 J.Z. 参与实验系统设计、前驱体选择、实验规划、数据解释、监督和稿件准备。Y.T. 参与了初始概念和技术方向。J.G.E. 和 J.H.W. 参与概念构思、方法学、分析、项目管理、资源、监督和稿件准备。所有作者均审阅并批准了最终稿件。

## 基金资助

J.H.W. 披露本研究工作得到 Tokyo Electron America, Inc. 的支持。J.G.E. 披露本研究工作得到 Robert A. Welch Foundation Grant F-0049 的支持。

## 利益冲突声明

本研究工作得到 Tokyo Electron America, Inc. 的支持。J.C.、S.G.-P.、H.L.、P.V.、J.Z. 和 Y.T. 是 Tokyo Electron 的雇员，并对本研究作出了贡献。其余作者声明不存在竞争性经济利益或非经济利益。

## 附加信息

**补充信息** 在线版本包含可在 https://doi.org/10.1038/s41467-026-80097-4 获取的补充材料。

**通讯与材料请求** 请联系 Jamie H. Warner。

**同行评审信息** *Nature Communications* 感谢 Jae-Hyun Lee 以及其他匿名评审人对本工作同行评审的贡献。同行评审文件可获取。

**转载与许可信息** 可访问 http://www.nature.com/reprints。

**出版商说明** Springer Nature 对已发表地图中的管辖权主张以及机构隶属关系保持中立。

**开放获取** 本文依据 Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International License 许可，允许出于非商业目的以任何媒介或格式使用、共享、分发和复制，前提是适当注明原作者和来源，提供 Creative Commons 许可链接，并说明是否修改了受许可材料。根据本许可，您无权共享改编自本文或其中部分内容的材料。本文中的图像或其他第三方材料包含在本文的 Creative Commons 许可中，除非在材料的致谢行中另有说明。如果材料未包含在本文的 Creative Commons 许可中，且您的预期用途不被法定法规允许或超出许可用途，则需要获得版权持有人的直接许可。查看本许可副本，请访问 http://creativecommons.org/licenses/by-nc-nd/4.0/。

© The Author(s) 2026

*Article in Press* 提前分享以让您更快获取新研究。该文章可被引用并带有永久 DOI。最终编辑版本将自动替换本文。
