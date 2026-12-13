// Conference entries use the meeting year.
window.PAPERS = [
  {
    id: "lady",
    title: "LaDy: Lagrangian-Dynamic Informed Network for Skeleton-based Action Segmentation via Spatial-Temporal Modulation",
    authors: "Haoyu Ji, Xueting Liu, Yu Gao, Wenze Huang, Zhihao Yang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE/CVF Conference on Computer Vision and Pattern Recognition", shortVenue: "CVPR",
    year: 2026, pages: "34449–34459", role: "first", status: "published", doi: "",
    url: "https://openaccess.thecvf.com/content/CVPR2026/html/Ji_LaDy_Lagrangian-Dynamic_Informed_Network_for_Skeleton-based_Action_Segmentation_via_Spatial-Temporal_CVPR_2026_paper.html",
    links: [
      { label: "PDF", url: "https://openaccess.thecvf.com/content/CVPR2026/papers/Ji_LaDy_Lagrangian-Dynamic_Informed_Network_for_Skeleton-based_Action_Segmentation_via_Spatial-Temporal_CVPR_2026_paper.pdf" },
      { label: "Code", url: "https://github.com/HaoyuJi/LaDy" },
      { label: "Supplement", url: "https://openaccess.thecvf.com/content/CVPR2026/supplemental/Ji_LaDy_Lagrangian-Dynamic_Informed_CVPR_2026_supplemental.pdf" },
      { label: "arXiv", url: "https://arxiv.org/abs/2603.24097" },
      { label: "Poster", url: "https://cvpr.thecvf.com/virtual/2026/poster/38526" },
      { label: "Video", url: "https://www.youtube.com/watch?v=PUMPA9oXnuY" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/cvpr/JiLGHYRWL26.html" }
    ],
    summaryZh: "LaDy 从关节轨迹估计广义力，借助受力变化区分轨迹相似的动作，定位动作切换的时刻。",
    summaryEn: "LaDy estimates generalized forces from joint trajectories to distinguish movements with similar paths and locate transitions between them.",
    abstractZh: "外形相似的动作可能由不同的力驱动。LaDy 从骨架关节轨迹估计广义力，用功与动能变化之间的关系约束估计过程。模型把这些动力学线索融入关节特征，并利用受力变化定位连续动作之间的边界。",
    abstractEn: "Two movements can trace similar paths while differing in the forces that drive them. LaDy estimates generalized forces from joint trajectories and constrains the estimates using the work–energy relationship. These dynamics help the model distinguish poses in space and locate transitions in time."
  },
  {
    id: "spectral-scalpel",
    title: "Spectral Scalpel: Amplifying Adjacent Action Discrepancy via Frequency-Selective Filtering for Skeleton-Based Action Segmentation",
    authors: "Haoyu Ji, Bowen Chen, Zhihao Yang, Wenze Huang, Yu Gao, Xueting Liu, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE/CVF Conference on Computer Vision and Pattern Recognition", shortVenue: "CVPR",
    year: 2026, pages: "12849–12859", role: "first", status: "published", doi: "",
    url: "https://openaccess.thecvf.com/content/CVPR2026/html/Ji_Spectral_Scalpel_Amplifying_Adjacent_Action_Discrepancy_via_Frequency-Selective_Filtering_for_CVPR_2026_paper.html",
    links: [
      { label: "PDF", url: "https://openaccess.thecvf.com/content/CVPR2026/papers/Ji_Spectral_Scalpel_Amplifying_Adjacent_Action_Discrepancy_via_Frequency-Selective_Filtering_for_CVPR_2026_paper.pdf" },
      { label: "Code", url: "https://github.com/HaoyuJi/SpecScalpel" },
      { label: "Video", url: "https://www.youtube.com/watch?v=2WCINO7EGsE" },
      { label: "arXiv", url: "https://arxiv.org/abs/2603.24134" },
      { label: "Poster", url: "https://cvpr.thecvf.com/virtual/2026/poster/37606" },
      { label: "Supplement", url: "https://openaccess.thecvf.com/content/CVPR2026/supplemental/Ji_Spectral_Scalpel_Amplifying_CVPR_2026_supplemental.pdf" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/cvpr/JiCYHGLRWL26.html" }
    ],
    summaryZh: "多尺度滤波器减弱相邻动作共有的频率成分，突出能区分两者的节律，让分割边界更清晰。",
    summaryEn: "Spectral Scalpel suppresses rhythms shared by neighboring actions to reveal the frequencies that distinguish one movement from the next.",
    abstractZh: "相邻动作常包含相似的节律，导致模型难以判断动作切换的时刻。Spectral Scalpel 用多尺度滤波器减弱共有的频率成分，突出区分动作的频率线索，再通过相邻动作间的差异损失训练分割模型。研究在五个公开数据集上检验了这一方法。",
    abstractEn: "Adjacent actions often share a rhythm that makes the transition between them hard to locate. Spectral Scalpel learns filters that attenuate shared frequencies and emphasize frequencies distinctive to each action. A loss on neighboring segments trains the filters to sharpen these boundaries. The study evaluates the approach on five public datasets."
  },
  {
    id: "relational-graph",
    title: "Text-Derived Relational Graph-Enhanced Network for Skeleton-Based Action Segmentation",
    authors: "Haoyu Ji, Bowen Chen, Weihong Ren, Wenze Huang, Zhihao Yang, Zhiyong Wang, Honghai Liu",
    venue: "IEEE Transactions on Image Processing", shortVenue: "IEEE TIP",
    year: 2025, volume: "34", pages: "7305–7320", role: "first", status: "published", doi: "10.1109/TIP.2025.3624581",
    url: "https://doi.org/10.1109/TIP.2025.3624581",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2503.15126" },
      { label: "Code", url: "https://github.com/HaoyuJi/TRG-Net" },
      { label: "arXiv", url: "https://arxiv.org/abs/2503.15126" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/tip/JiCRHYWL25.html" }
    ],
    summaryZh: "TRG-Net 从文本中构建两张关系图，一张刻画关节间的协作，另一张描述动作类别间的相似性。",
    summaryEn: "TRG-Net builds two graphs from text to model how joints move together and how action categories relate to one another.",
    abstractZh: "哪些关节会协同运动，哪些动作在语义上相近？TRG-Net 借助大语言模型构建关节关系图和动作关系图。前者随帧和通道调整关节间的信息传递，后者为逐帧分类提供类别关系监督。研究在四个骨架动作数据集上进行了评估。",
    abstractEn: "TRG-Net uses a language model to build two graphs: one describes relationships between joints, the other between actions. The joint graph adapts how features are combined across space and time. The action graph supplies supervision about the relative similarity of action classes. The evaluation covers four public datasets."
  },
  {
    id: "snippet-transformer",
    title: "Snippet-Aware Transformer With Multiple Action Elements for Skeleton-Based Action Segmentation",
    authors: "Haoyu Ji, Bowen Chen, Wenze Huang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE Transactions on Neural Networks and Learning Systems", shortVenue: "IEEE TNNLS",
    year: 2025, volume: "36(9)", pages: "17462–17476", role: "first", status: "published", doi: "10.1109/TNNLS.2025.3563025",
    url: "https://doi.org/10.1109/TNNLS.2025.3563025",
    links: [
      { label: "Code", url: "https://github.com/HaoyuJi/ME-ST" },
      { label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/40327485/" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/tnn/JiCHRWL25.html" }
    ],
    summaryZh: "ME-ST 在不同时间尺度上寻找关键关节和短暂的子动作，利用这些局部线索切分连续动作。",
    summaryEn: "ME-ST uses attention across joints and time to find brief, distinctive movements that help segment longer action sequences.",
    abstractZh: "动作的识别线索往往集中在特定身体部位和短暂的子动作上。ME-ST 分别沿关节与时间维度分配注意力，在多种时间尺度上提取动作片段，帮助模型从连续骨架序列中区分不同动作。",
    abstractEn: "A movement can be identified by a few joints or a brief sub-action within a longer sequence. ME-ST directs attention across joints and across time to recover these cues at different scales, then uses them to segment continuous skeletal motion."
  },
  {
    id: "lasau",
    title: "Language-Assisted Skeleton Action Understanding for Skeleton-Based Temporal Action Segmentation",
    authors: "Haoyu Ji, Bowen Chen, Xinglong Xu, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "European Conference on Computer Vision", shortVenue: "ECCV",
    year: 2024, pages: "400–417", role: "first", status: "published", doi: "10.1007/978-3-031-72949-2_23",
    url: "https://doi.org/10.1007/978-3-031-72949-2_23",
    links: [
      { label: "PDF", url: "https://www.ecva.net/papers/eccv_2024/papers_ECCV/papers/07145.pdf" },
      { label: "Code", url: "https://github.com/HaoyuJi/LaSA" },
      { label: "Video", url: "https://www.youtube.com/watch?v=502arbZa7bM" },
      { label: "Supplement", url: "https://www.ecva.net/papers/eccv_2024/papers_ECCV/papers/07145-supp.pdf" },
      { label: "Poster", url: "https://eccv.ecva.net/virtual/2024/poster/1462" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/eccv/JiCXRWL24.html" }
    ],
    summaryZh: "LaSA 借助关节和动作的文字描述，学习身体部位间的联系和动作间的语义关系，逐帧识别动作。",
    summaryEn: "LaSA uses descriptions of joints and actions to guide attention across body parts and teach the model how action categories relate.",
    abstractZh: "LaSA 将关节和动作的文字描述引入骨架时序分割。关节文本帮助模型学习不同身体部位之间的联系，动作文本则为类别之间的语义关系提供监督，由此改善长序列中的逐帧识别。",
    abstractEn: "LaSA brings descriptions of joints and actions into skeleton-based segmentation. Text about joints guides attention between body parts, while descriptions of actions teach the model how categories relate. Both sources of information support frame-level recognition in long motion sequences."
  },
  {
    id: "physflownet",
    title: "PhysFlowNet: Learning Canonical Latent Manifolds via Spatio-Spectral Physics Priors for Underwater Object Detection",
    authors: "Xueting Liu, Haoyu Ji, Wenze Huang, Zhihao Yang, Yu Gao, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "European Conference on Computer Vision", shortVenue: "ECCV",
    year: 2026, pages: "613–631", role: "co-first", status: "published", doi: "10.1007/978-3-032-37038-9_35",
    url: "https://doi.org/10.1007/978-3-032-37038-9_35",
    links: [
      { label: "PDF", url: "https://media.eventhosts.cc/Conferences/ECCV2026/pdfs/2333.pdf" },
      { label: "Event", url: "https://eccv.ecva.net/virtual/2026/poster/3641" },
      { label: "Video", url: "https://www.youtube.com/watch?v=kJYXClQA6bg" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/eccv/LiuJHYGRWL26.html" }
    ],
    summaryZh: "PhysFlowNet 结合空间与频谱中的物理先验，在降采样时保留水下目标的轮廓和纹理细节。",
    summaryEn: "PhysFlowNet combines spatial and spectral physics priors with downsampling that preserves fine details for underwater object detection.",
    abstractZh: "在浑浊水域中，散射和光照衰减会让同一类目标呈现出不同的纹理。PhysFlowNet 从图像的空间结构与频谱中提取物理先验，用并行物理残差模块把偏移的特征拉回清晰图像的特征流形。降采样时，模型继续用这一先验保留细小纹理和轮廓。",
    abstractEn: "Light attenuation and scattering change how underwater objects appear to a detector. PhysFlowNet combines spatial structure with frequency cues to estimate these distortions. A physics-guided residual block moves features toward the manifold of clear images, while a dedicated downsampling step preserves textures and edges."
  },
  {
    id: "topology-motion",
    title: "Topology-Motion Decoupling Framework With Textual Regularization for Skeleton-Based Temporal Action Segmentation",
    authors: "Zhihao Yang, Haoyu Ji, Bowen Chen, Wenze Huang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE Transactions on Circuits and Systems for Video Technology", shortVenue: "IEEE TCSVT",
    year: 2026, volume: "36(5)", pages: "7236–7249", role: "co-first", status: "published", doi: "10.1109/TCSVT.2025.3637737",
    url: "https://doi.org/10.1109/TCSVT.2025.3637737",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W4416748721" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/tcsv/YangJCHRWL26.html" }
    ],
    summaryZh: "模型分别学习骨架的连接结构和关节的运动轨迹，再用文本语义约束动作特征，区分细微的动作变化。",
    summaryEn: "The model learns skeletal structure and joint motion separately, then uses text to guide the segmentation of fine-grained actions.",
    abstractZh: "动作类别与动作边界依赖不同的线索。TMD 用骨架拓扑表示关节间的关系，另设运动分支提取关节轨迹的时间梯度。两个分支交换特征，训练时再分别用边界帧和非边界帧的文本提示引导学习。",
    abstractEn: "Joint configurations help distinguish actions, while changes in movement help locate transitions. TMD separates skeletal topology from the temporal gradients of joint trajectories, then exchanges information between the two branches. Separate text prompts guide learning on boundary and non-boundary frames."
  },
  {
    id: "affective-imitation",
    title: "A Humanoid Robot to Assess the Affective Imitative Expression Abilities of Children with Autism Spectrum Disorder",
    authors: "Haoyu Ji, Bowen Chen, Zhiyong Wang, Hanwei Ma, Ruihan Lin, Yixuan Sheng, Honghai Liu",
    venue: "International Conference on Machine Learning and Cybernetics", shortVenue: "ICMLC",
    year: 2023, pages: "352–357", role: "first", status: "published", doi: "10.1109/ICMLC58545.2023.10327992",
    url: "https://doi.org/10.1109/ICMLC58545.2023.10327992",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W4389077403" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/icmlc/JiCWMLSL23.html" }
    ],
    summaryZh: "面向孤独症儿童设计的机器人通过表情示范与模仿任务，帮助评估情绪表达能力。",
    summaryEn: "A humanoid robot demonstrates facial expressions for an imitation task designed to assess expressive skills in children on the autism spectrum.",
    abstractZh: "这项研究设计了一款人形机器人，让参与者跟随示范模仿情绪表情。系统根据多项表现指标生成模仿能力评估量表。评估方案面向孤独症谱系障碍儿童，初步可行性实验由 10 名神经典型成年人参与。",
    abstractEn: "The robot guides participants through a facial expression imitation task. The system combines several performance measures into a rating scale. The protocol was designed for children on the autism spectrum, and the initial feasibility study involved ten neurotypical adults."
  },
  {
    id: "dofa",
    title: "DoFA: Multi-Receptive Field Context Extraction via Dual-Phase Feature Aggregation Network for Underwater Object Detection",
    authors: "Xueting Liu, Haoyu Ji, Wenze Huang, Zhihao Yang, Yu Gao, Jinbin Guo, Ziyang Tang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "International Conference on Intelligent Robotics and Applications", shortVenue: "ICIRA",
    year: 2026, role: "corresponding", status: "accepted", doi: "", url: "",
    links: [
      { label: "PDF", url: "assets/papers/dofa.pdf" },
      { label: "Program", url: "https://r2.overlink.top/icira2026/ICIRA-2026-eBOOK.pdf#page=9" }
    ],
    summaryZh: "DoFA 将局部纹理与全局场景信息双向结合，在浑浊水体中保留目标的细小轮廓。",
    summaryEn: "DoFA combines local texture with global context to preserve fine object contours in turbid water.",
    abstractZh: "浑浊水体中的背景噪声容易淹没生物的细小纹理。DoFA 的双阶段特征聚合模块把不同膨胀率的分组卷积与全局上下文结合起来。浅层纹理和深层语义再通过无参数的空间与通道注意力相互引导，帮助检测器保留目标轮廓。研究在四个水下目标检测基准上进行了评估。",
    abstractEn: "Fine textures can disappear into the background in murky water. DoFA combines grouped convolutions at progressively larger dilation rates with global context. Parameter-free spatial and channel attention lets shallow texture features and deeper semantic features guide each other. The study evaluates the detector on four underwater benchmarks."
  },
  {
    id: "ancnet",
    title: "ANCNet: Anti-Aliasing Neuromorphic Cleaning Network for Underwater Object Detection",
    authors: "Xueting Liu, Haoyu Ji, Ziyang Tang, Jinbin Guo, Yu Gao, Zhihao Yang, Wenze Huang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "International Conference on Intelligent Robotics and Applications", shortVenue: "ICIRA",
    year: 2026, role: "corresponding", status: "accepted", doi: "", url: "",
    links: [
      { label: "PDF", url: "assets/papers/ancnet.pdf" },
      { label: "Program", url: "https://r2.overlink.top/icira2026/ICIRA-2026-eBOOK.pdf#page=9" }
    ],
    summaryZh: "ANCNet 在降采样时抑制散射噪声，保留水下目标的微弱边缘，无需额外的图像复原步骤。",
    summaryEn: "ANCNet suppresses backscatter during downsampling to retain faint underwater boundaries without separate image restoration.",
    abstractZh: "水下图像降采样时，散射噪声可能与真实边缘混在一起。ANCNet 用 NeuMOC 模块代替常规降采样层，结合双分支卷积与空间自相似性，在缩小特征图的同时抑制背景干扰。研究在 DUO、RUOD、TrashCan 和 Brackish 上评估了这种无需额外图像复原的检测方法。",
    abstractEn: "Downsampling underwater imagery can fold backscatter noise into object edges. ANCNet replaces conventional downsampling layers with NeuMOC, which combines two convolutional branches with spatial self-similarity to suppress background artifacts while preserving weak boundaries. Tests on DUO, RUOD, TrashCan and Brackish use no separate image restoration step."
  },
  {
    id: "hkafer",
    title: "HKAFER: Achieve Visual Parameter-Efficient Fine-Tuning via Heterogeneous Kronecker Adaptation for Facial Expression Recognition",
    authors: "Yu Gao, Haoyu Ji, Zhiyong Wang, Wenze Huang, Qian Dong, Zhihao Yang, Xueting Liu, Weihong Ren, Honghai Liu",
    venue: "AAAI Conference on Artificial Intelligence", shortVenue: "AAAI",
    year: 2026, volume: "40(6)", pages: "4203–4211", role: "coauthor", status: "published", doi: "10.1609/aaai.v40i6.42416",
    url: "https://doi.org/10.1609/aaai.v40i6.42416",
    links: [
      { label: "PDF", url: "https://ojs.aaai.org/index.php/AAAI/article/download/42416/46377" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/aaai/GaoJWHDYLRL26.html" }
    ],
    summaryZh: "HKAFER 采用异构克罗内克适配，仅微调视觉编码器中的少量参数，即可提取面部表情特征。",
    summaryEn: "HKAFER uses heterogeneous Kronecker adaptation to fine-tune a small set of visual encoder parameters for facial expression recognition.",
    abstractZh: "遮挡和头部姿态变化会让表情识别模型把注意力放在无关区域。HKAFER 在预训练图像编码器中并行引入多个尺度的克罗内克适配器，以少量可训练参数调整视觉特征，捕捉与表情变化相关的局部线索。",
    abstractEn: "Occlusion and head pose can distract a model from facial expressions. HKAFER adapts a pretrained image encoder with parallel Kronecker adapters at different scales. This lets the model learn expression cues while updating relatively few parameters."
  },
  {
    id: "supervised-contrastive",
    title: "Exploring Supervised Contrastive Learning for Skeleton-Based Temporal Action Segmentation",
    authors: "Bowen Chen, Haoyu Ji, Hanwei Ma, Ruihan Lin, Wei Nie, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE Transactions on Cognitive and Developmental Systems", shortVenue: "IEEE TCDS",
    year: 2025, volume: "17(4)", pages: "964–975", role: "coauthor", status: "published", doi: "10.1109/TCDS.2025.3532694",
    url: "https://doi.org/10.1109/TCDS.2025.3532694",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W4406754984" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/tamd/ChenJMLNRWL25.html" }
    ],
    summaryZh: "有监督对比学习利用动作标签拉近同类动作的特征、分离异类特征，帮助模型切分连续骨架序列。",
    summaryEn: "Supervised contrastive learning uses action labels to group similar movements and separate distinct actions in continuous skeleton sequences.",
    abstractZh: "同一动作的不同帧在特征空间中可能相距很远。该方法在帧和片段两个层次引入有监督对比损失，根据预测置信度挑选难以区分的样本，用学到的表示进一步细化动作边界。",
    abstractEn: "Frames from the same action may look different. The method trains a frame embedding with supervised contrastive losses at both the frame and segment levels. Prediction confidence guides the selection of difficult anchors, and a refinement branch uses the learned features to adjust action boundaries."
  },
  {
    id: "multiscale-segmentation",
    title: "Multiscale Skeleton-Based Temporal Action Segmentation Using Hierarchical Temporal Modeling and Prediction Ensemble",
    authors: "Bowen Chen, Wei Nie, Haoyu Ji, Weihong Ren, Qiyi Tong, Zhiyong Wang, Honghai Liu",
    venue: "IEEE Transactions on Cybernetics", shortVenue: "IEEE TCYB",
    year: 2025, volume: "55(6)", pages: "2779–2791", role: "coauthor", status: "published", doi: "10.1109/TCYB.2025.3559660",
    url: "https://doi.org/10.1109/TCYB.2025.3559660",
    links: [
      { label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/40266863/" },
      { label: "OpenAlex", url: "https://openalex.org/W4409723769" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/tcyb/ChenNJRTWL25.html" }
    ],
    summaryZh: "时间概率金字塔融合不同时间尺度的动作预测，帮助模型在同一段骨架序列中切分时长各异的动作。",
    summaryEn: "A temporal pyramid combines predictions across multiple time scales to segment both brief and sustained actions in the same sequence.",
    abstractZh: "长动作容易被切碎，短动作又容易被相邻片段吞没。MSTAS 用 U 形时间金字塔在多个尺度上预测逐帧动作概率，先动态校准各尺度的置信度，再对概率取平均，得到一条统一的动作序列。",
    abstractEn: "Long actions can fragment while short ones can disappear into their neighbors. MSTAS builds a U-shaped temporal pyramid of per-frame class probabilities. It calibrates confidence at each scale before averaging the distributions into a single sequence of action labels."
  },
  {
    id: "visual-cognition",
    title: "An Interactive System for Assessing Visual-Cognitive Abilities in Children with Autism Spectrum Disorder",
    authors: "Ziyang Tang, Haoyu Ji, Jinbin Guo, Zhihao Yang, Wenze Huang, Yu Gao, Xueting Liu, Jiao Liu, Hui Hu, Peile Zhang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "IEEE International Conference on Control and Automation", shortVenue: "ICCA",
    year: 2026, pages: "2042–2047", role: "coauthor", status: "published", doi: "10.1109/ICCA69928.2026.11618273",
    url: "https://doi.org/10.1109/ICCA69928.2026.11618273",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W7172460807" }
    ],
    summaryZh: "系统将触屏操作记录与行为视频对应起来，评估孤独症谱系障碍儿童在颜色和形状识别任务中的表现。",
    summaryEn: "The system pairs touchscreen events with video to assess how children on the autism spectrum identify colors and shapes.",
    abstractZh: "儿童在桌面触屏上完成颜色与形状认知任务。系统将触控日志与摄像机记录的行为对齐，从完成度、准确率、反应时间和注意表现等方面分析任务过程。研究比较了 10 名孤独症谱系障碍儿童和 10 名典型发育儿童的表现。",
    abstractEn: "Children complete color and shape tasks on a tabletop touchscreen. The system aligns touch logs with video observations to measure completion, accuracy, response time and attention. The study compares ten children on the autism spectrum with ten typically developing children."
  },
  {
    id: "dynamic-memory",
    title: "Dynamic Memory Reconciliation for Online Action Detection",
    authors: "Wenze Huang, Haoyu Ji, Zhihao Yang, Bowen Chen, Zimo Jiang, Zhiyong Wang, Weihong Ren, Honghai Liu",
    venue: "International Conference on Intelligent Robotics and Applications", shortVenue: "ICIRA",
    year: 2025, pages: "534–547", role: "coauthor", status: "published", doi: "10.1007/978-981-95-2101-2_44",
    url: "https://doi.org/10.1007/978-981-95-2101-2_44",
    links: [
      { label: "PDF", url: "https://link.springer.com/content/pdf/10.1007/978-981-95-2101-2_44.pdf" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/icira/HuangJYCJWRL25.html" }
    ],
    summaryZh: "在线检测器通过循环移位重组长期记忆，并筛选近期视频帧中的变化线索，判断此刻正在发生的动作。",
    summaryEn: "The online detector reorganizes past observations through cyclic shifts and selects cues from recent frames to identify the current action.",
    abstractZh: "在线动作检测需要仅凭当前和以往的视频帧判断正在发生的动作。该方法用循环移位重组长期上下文，并对近期帧进行自适应门控，以提取与当前动作相关的变化线索。",
    abstractEn: "An online detector must identify an action using only frames already seen. This method reorganizes longer-term context through cyclic shifts and gates local features to emphasize changes relevant to the ongoing action."
  },
  {
    id: "multigranularity",
    title: "Efficient Skeleton-Based Action Segmentation via Multi-granularity Perception",
    authors: "Zhihao Yang, Haoyu Ji, Wenze Huang, Bowen Chen, Zimo Jiang, Weihong Ren, Zhiyong Wang, Honghai Liu",
    venue: "International Conference on Intelligent Robotics and Applications", shortVenue: "ICIRA",
    year: 2025, pages: "473–483", role: "coauthor", status: "published", doi: "10.1007/978-981-95-2101-2_39",
    url: "https://doi.org/10.1007/978-981-95-2101-2_39",
    links: [
      { label: "PDF", url: "https://link.springer.com/content/pdf/10.1007/978-981-95-2101-2_39.pdf" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/icira/YangJHCJRWL25.html" }
    ],
    summaryZh: "轻量模型融合局部特征、多尺度时间注意力与全局信息，以较低的计算开销切分时长各异的动作。",
    summaryEn: "A lightweight model combines local motion cues, multiscale temporal attention and global context to segment actions of different durations.",
    abstractZh: "同一段骨架序列中，短促的动作需要局部细节，长动作则需要更宽的时间范围。模型先校准特征通道，再结合局部特征变换、多尺度时间注意力和全局自注意力，同时预测每帧的动作类别和动作边界。",
    abstractEn: "A brief gesture and a sustained action call for different temporal contexts. The network recalibrates feature channels and combines local feature transformations with multiscale temporal attention and global self-attention. Separate heads predict frame labels and action boundaries."
  },
  {
    id: "dual-loss",
    title: "Center and Link: A Dual-Loss Approach for Holistic Human Pose Estimation",
    authors: "Jinbin Guo, Haoyu Ji, Wenze Huang, Zhihao Yang, Yu Gao, Jian Huang, Zhiyong Wang",
    venue: "IFAC Symposium on Analysis, Design and Evaluation of Human–Machine Systems", shortVenue: "IFAC HMS",
    year: 2025, volume: "59(35)", pages: "232–237", role: "coauthor", status: "published", doi: "10.1016/j.ifacol.2025.12.481",
    url: "https://doi.org/10.1016/j.ifacol.2025.12.481",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W7118595371" }
    ],
    summaryZh: "研究分别约束人体关键点的位置和解剖连接关系，考察两项损失对姿态估计模型收敛的影响。",
    summaryEn: "Two losses supervise keypoint locations and anatomical connections to study how each constraint affects convergence in human pose estimation.",
    abstractZh: "人体姿态估计需要同时考虑单个关键点的位置与关键点之间的结构关系。该研究在训练中分别约束关键点中心和解剖连接关系，考察两种损失对模型收敛的影响。",
    abstractEn: "Human pose estimation depends on both the positions of keypoints and how they are connected. Two training losses supervise their centers and anatomical links. The study examines how these constraints affect convergence."
  },
  {
    id: "balance-assessment",
    title: "An Assessment System for Balance Abilities in Children with Autism Spectrum Disorder",
    authors: "Wenze Huang, Jin Li, Haoyu Ji, Boyu Ying, Xiaoxia Ma, Xiangdong Zhang, Zhiyong Wang",
    venue: "International Conference on Intelligent Robotics and Applications", shortVenue: "ICIRA",
    year: 2024, pages: "291–304", role: "coauthor", status: "published", doi: "10.1007/978-981-96-0777-8_21",
    url: "https://doi.org/10.1007/978-981-96-0777-8_21",
    links: [
      { label: "PDF", url: "https://link.springer.com/content/pdf/10.1007/978-981-96-0777-8_21.pdf" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/icira/HuangLJYMZW24.html" }
    ],
    summaryZh: "面向孤独症儿童设计的平衡评估系统结合游戏引导和在线动作检测，记录并评估动作表现。",
    summaryEn: "Designed for children on the autism spectrum, the system pairs guided balance games with online action detection to score movements.",
    abstractZh: "系统通过游戏示范引导参与者完成平衡动作，用在线动作检测记录动作的执行过程并评分。系统面向孤独症谱系障碍儿童设计，研究先在 10 名神经典型成年人中检验了流程的可行性。",
    abstractEn: "An interactive game demonstrates balance tasks and guides participants through each movement. Online action detection tracks performance and supplies the measurements for scoring. The system was designed for children on the autism spectrum and initially tested for feasibility with ten neurotypical adults."
  },
  {
    id: "grouptrack",
    title: "GroupTrack: Multi-Object Tracking by Using Group Motion Patterns",
    authors: "Xinglong Xu, Weihong Ren, Gan Sun, Haoyu Ji, Yu Gao, Honghai Liu",
    venue: "IEEE/RSJ International Conference on Intelligent Robots and Systems", shortVenue: "IROS",
    year: 2024, pages: "4896–4903", role: "coauthor", status: "published", doi: "10.1109/IROS58592.2024.10802541",
    url: "https://doi.org/10.1109/IROS58592.2024.10802541",
    links: [
      { label: "OpenAlex", url: "https://openalex.org/W4405787010" },
      { label: "DBLP", url: "https://dblp.org/rec/conf/iros/XuRSJG024.html" }
    ],
    summaryZh: "GroupTrack 利用邻近目标的群体运动模式，预测被遮挡目标的位置，并在前后帧之间匹配目标。",
    summaryEn: "GroupTrack uses the motion of nearby objects to predict an occluded target’s position and match detections across frames.",
    abstractZh: "当行人被遮挡时，单条轨迹提供的运动线索有限。GroupTrack 为每条短轨迹选择邻近轨迹，用群体运动预测目标位置，并将预测与下一帧的检测结果关联起来。研究在 MOT17 和 MOT20 上评估了这一策略。",
    abstractEn: "Occlusion makes individual tracks difficult to follow. GroupTrack selects neighboring tracklets and uses their collective motion to predict each target’s position and associate it with new detections. The study evaluates this strategy on MOT17 and MOT20."
  },
  {
    id: "part-motion-learning",
    title: "Language-Assisted Human Part Motion Learning for Skeleton-Based Temporal Action Segmentation",
    authors: "Bowen Chen, Haoyu Ji, Zhiyong Wang, Benjamin Filtjens, Chunzhuo Wang, Weihong Ren, Bart Vanrumste, Honghai Liu",
    venue: "arXiv:2410.06353", shortVenue: "arXiv",
    year: 2024, eprint: "2410.06353", primaryClass: "cs.CV", role: "coauthor", status: "preprint", doi: "10.48550/arXiv.2410.06353",
    url: "https://arxiv.org/abs/2410.06353",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2410.06353" },
      { label: "Code", url: "https://github.com/hitcbw/LPL" },
      { label: "DBLP", url: "https://dblp.org/rec/journals/corr/abs-2410-06353.html" }
    ],
    summaryZh: "LPL 将全身与局部肢体的运动特征分别对齐到相应的文字描述，利用动作间的语义关系辅助逐帧识别。",
    summaryEn: "LPL aligns whole-body and body-part movements with their text descriptions to guide frame-by-frame action recognition in skeleton sequences.",
    abstractZh: "LPL 同时学习全身运动与局部肢体运动的特征，用于逐帧识别连续骨架序列中的动作。在训练时，模型将这些特征与全身和身体部位两个层次的动作文本描述对齐，使相近动作之间的语义关系能够指导骨架特征学习。",
    abstractEn: "LPL combines whole-body movement with the motion of individual body parts to identify actions frame by frame. During training, it aligns skeleton features with descriptions of the action at both scales. This lets the model use semantic relationships between action labels when learning to distinguish movements."
  },
  {
    id: "behavioral-biomarkers",
    title: "A Framework for Behavioral Biomarker Analysis via Action Segmentation in Early Autism Screening",
    authors: "Wenze Huang, Bingrui Zhou, Bowen Chen, Haoyu Ji, Zhihao Yang, Yu Gao, Xueting Liu, Jingjing Liu, Weihong Ren, Zhiyong Wang, Xiu Xu, Honghai Liu",
    venue: "ENGINEERING Health and Rehabilitation Engineering", shortVenue: "EHRE",
    year: 2026, volume: "1(1)", pages: "93–107", role: "coauthor", status: "published", doi: "10.2738/ENGHRE.2026.0007",
    url: "https://doi.org/10.2738/ENGHRE.2026.0007",
    links: [
      { label: "PDF", url: "https://journal.hep.com.cn/ehre/EN/PDF/10.2738/ENGHRE.2026.0007" }
    ],
    summaryZh: "LAPS-AS 从临床人员的动作中定位观察时间窗，再分析儿童在每个任务步骤中的行为回应。",
    summaryEn: "LAPS-AS segments the clinician’s actions to identify when to measure a child’s response during each task.",
    abstractZh: "在连续的医患互动中，什么时候应该观察儿童的回应？LAPS-AS 先根据临床人员的骨架动作划分任务步骤，系统再在对应时间窗中提取并评分儿童的行为标志物。研究用 48 名参与者的 96 段录像，将两个任务中的自动评分与专家评估进行比较。",
    abstractEn: "When should a child’s response be measured during a clinical interaction? LAPS-AS segments the clinician’s movements into protocol steps. The system then extracts and scores the child’s behavioral cues within the corresponding time windows. The study compares these scores with expert assessments across two protocols using 96 recordings from 48 participants."
  }
];

for (const paper of window.PAPERS) {
  paper.links ??= [];
}
