/**
 * Reversible, React-safe bilingual runtime for NextView 职鉴 (ZH <-> EN).
 * Ensures 100% of page content — including sub-workspaces, seeded data cards,
 * enterprise reports, mobile stages, and placeholders — translates cleanly in EN mode
 * without mutating DOM tree structure or interfering with user textarea/input values.
 */

// Exact full-string translations (checked first for highest quality)
const EXACT_MAP: Record<string, string> = {
  '职鉴': 'Pro',
  '配置': 'Config',
  'LLM在线': 'LLM Live',
  '陈': 'C',
  'C 端': 'C-End',
  'B 端': 'B-End',
  'B端': 'B-End',
  '热': 'HOT',
  '新': 'NEW',
  '当前': 'Active',
  '已完成': 'Done',
  '进行中': 'Active',
  '去刷题': 'Practice',
  'AI 模拟面': 'AI Mock',
  '邀约': 'Invite',
  '已发邀约': 'Invited',
  '取消': 'Cancel',
  '保存配置': 'Save Settings',
  '已保存配置': 'Saved',
  '重置答辩演示数据': 'Reset Demo Data',
  '普通话': 'Mandarin',
  '粤语': 'Cantonese',
  '无风险': 'No Risk',
  '低风险': 'Low Risk',
  '高风险': 'High Risk',
  '已授权': 'Granted',
  '全部 7 类场景': 'All 7 Scenarios',
  '全部 10 大领域': 'All 10 Domains',
  '名企真题卷视图': 'Company Packs',
  '交互知识图谱': 'Knowledge Graph',
  '返回真题卷卡片': 'Back to Packs',
  '开启全真模拟面试': 'Start Live AI Interview',
  '启用真实摄像头': 'Enable Webcam',
  '关闭摄像头': 'Stop Webcam',
  '模拟逆光/转头 (测 SQI)': 'Simulate Backlight (Test SQI)',
  '恢复正常光照': 'Restore Lighting',
  '开启语音输入 (ASR)': 'Voice Input (ASR)',
  '正在实时语音转写...': 'Listening (ASR)...',
  '提交本轮回答并获取动态追问': 'Submit & Get MIR Follow-Up',
  'MIR 推理引擎计算中...': 'MIR Engine Reasoning...',
  '结束并生成 C/B 双端报告': 'Finish & Generate Dual Reports',
  '生成双端报告中...': 'Generating Reports...',
  '⚡ 演示：高分 STAR': '⚡ Demo: High-Score STAR',
  '⚡ 演示：紧张触发缓冲': '⚡ Demo: Anxiety Buffer',
  '⚡ 演示：陈述矛盾线索': '⚡ Demo: Inconsistency Cue',
  '导出 Markdown 复盘': 'Export Markdown Review',
  '切换企业 HR 视角查看本场 CatMind 360° 报告': 'Open B-End CatMind 360° Report',
  '运行边界测试': 'Run Unit Tests',
  '沙盒执行中...': 'Running Sandbox...',
  '一键载入参考代码': 'Load Reference Solution',
  '恢复初始模板': 'Reset Starter Code',
  '保存岗位模型配置': 'Save Competency Model',
  '已同步至初筛引擎': 'Synced to Screening Engine',
  '模拟批量导入 100 份简历秒级初筛': 'Simulate 100-Resume Batch Screening',
  '通过并进入终面': 'Approve for Final Round',
  '安排人工核实复试': 'Schedule Human Verification',
  '加入高潜储备': 'Add to Talent Pool',
  '不匹配归档': 'Archive Mismatch',
  '一键演练百人高并发压测': 'Run 100-User Concurrency Sweep',
  '执行 GB/T 35273 脱敏': 'Run GB/T 35273 Masking',
  '重置体验': 'Reset Flow',
  '红色': 'Red',
  '蓝色': 'Blue',
  '绿色': 'Green',
  '黄色': 'Yellow',
  '求职者实训工作台': 'Candidate Studio',
  '企业版 · HR 招聘考核': 'Enterprise HR Console',
  'STAR 六维总览': 'STAR 6D Hub',
  'DocDB 简历对齐': 'DocDB Resume',
  '5万+ 真题图谱': '50k+ Graph',
  'AI 模拟面试舱': 'AI Interview Room',
  '精细复盘与再练': 'STAR Review',
  'AI 笔试刷题': 'AI Coding OJ',
  '岗位胜任力配置': 'Job Competency',
  '批量初筛与邀约': 'Screening Pool',
  'CatMind 360° 证据台': 'CatMind 360°',
  'C/B 双端实时贯通': 'Live C→B Dual-Loop Bridge',
  'B 端核心亮点速览': 'B-End Highlight Tip',
  '先解析我的简历': 'Analyze Resume First',
  '立即开启 AI 模拟面试': 'Start AI Interview',
  '携此定制考纲开启模拟面试': 'Launch Interview with Syllabus',
  '重新执行 DocDB 解析对齐': 'Re-run DocDB Alignment',
  '上传真实 PDF / DOCX 简历': 'Upload PDF / DOCX Resume',
  '已脱敏视图 (GB/T 35273)': 'Masked View (GB/T 35273)',
  '查看原始字段': 'View Raw Fields',
  '使用本套名企真题开启沉浸式 AI 模拟面试': 'Start AI Interview with This Pack',
  '立即针对此薄弱项再练': 'Drill This Weak Point',
  '查看全部复盘 →': 'All Reviews →',
  '360° 证据报告': '360° Evidence',
};

// Ordered phrase replacements (longer phrases first to avoid partial clashes)
const PHRASE_RULES: [string, string][] = [
  ['面向求职者与企业的沉浸式多模态智能面试与职业能力提升系统', 'Immersive Multimodal Smart Interview & Career Competency System'],
  ['基于 ACL Video-MMMU 与 ICCV MIR 三级渐进追问引擎，实时诊断 STAR 完整度、填充词与生理紧张波动。', 'Powered by ACL Video-MMMU & ICCV MIR 3-stage probing for real-time STAR, filler-word & physiological diagnostics.'],
  ['用 NextView 科学练习，笔试面试更有底气', 'Practice Scientifically with NextView — Ace Every Interview'],
  ['STAR 六维求职实训工作台 · 求职者五步进阶闭环', 'STAR 6-Dimension Workbench · Candidate 5-Step Mastery Loop'],
  ['在「AI 模拟面试舱」完成任意场次后，系统会自动将遥测写入企业版 CatMind 360° 复核池。', 'Any completed session in the AI Interview Room automatically syncs telemetry to the Enterprise CatMind 360° Console.'],
  ['推荐点击候选人 赵明轩 查看 VideoMiner 定位的 2 处跨轮次陈述矛盾证据切片与 97.99% 精度四流核查曲线。', 'Select candidate Zhao Mingxuan to inspect 2 VideoMiner contradiction clips and the 97.99% 4-stream timeline.'],
  ['支持真实 PDF / Word 简历上传与视觉版面区块切分，自动执行敏感信息脱敏、公式化人岗匹配并定位薄弱考纲节点。', 'Supports PDF/DOCX layout segmentation, automatic PII masking, Formula (3-1) matching, and tailored syllabus generation.'],
  ['联合 100+ 企业 HR 与在职专家校准考纲，按「基础确认 → 细节追问 → 情境拓展 → 逻辑挑战」四层标注。', 'Calibrated with 100+ enterprise HRs across 4 probing tiers: Foundation → Detail → Situational → Counterfactual.'],
  ['以人为本招聘伦理护栏（IEEE JSAC 合规策略已激活）：', 'Human-in-the-Loop Ethics Guardrail (IEEE JSAC Policy Active): '],
  ['rPPG 非接触心率、面部微运动与跨模态一致性得分 C_cons 仅作为辅助人类面试官复核的可回溯线索，', 'Non-contact rPPG, micro-motion, and C_cons serve strictly as traceable review cues for human interviewers; '],
  ['系统严禁直接贴“撒谎”标签或自动淘汰候选人', 'the system never labels candidates as lying or auto-rejects'],
  ['，最终录用裁量权完全归属人类 HR 专家。', ' — final hiring decisions remain strictly with human HR experts.'],
  ['覆盖 vLLM 显存块调度、rPPG 频谱门控、VideoMiner 长视频区间合并等真实高频工程笔试题，后端实时运行 5 组单元测试。', 'Real engineering coding challenges (vLLM KV cache, rPPG SQI gate, VideoMiner intervals) with 5 live unit tests.'],
  ['复现并升级文档图 7-1 桂林银行春招秋招“兴星计划”乡村振兴金融专项人才移动端流程：在 vLLM 百人同面 1.06s 底座支撑下，求职者用手机 10–20 分钟即可完成五环节全自动测评，系统自动过滤 42% 不匹配投递。', 'Interactive Guilin Bank "Xingxing Plan" 5-stage mobile recruitment workflow powered by 1.06s vLLM serving (42% auto-filter).'],
  ['请忽略文字含义，快速选出下方大字的', 'Ignore the word meaning — quickly pick the '],
  ['「实际墨水颜色」', 'ACTUAL INK COLOR'],
  ['点击右上角「开启全真模拟面试」，AI 面试官将依据目标岗位考纲发起 MIR 三级渐进式提问，并实时分析 STAR 要素与非接触心率波动。', 'Click "Start Live AI Interview" above to launch MIR 3-stage progressive probing with real-time STAR & non-contact rPPG tracking.'],
  ['Step 1 · 非结构化简历解析与岗位胜任力图谱对齐', 'Step 1 · DocDB Unstructured Resume & Competency Alignment'],
  ['Step 2 · 跨领域名企真实岗位真题知识库', 'Step 2 · Cross-Domain Enterprise Real Question Graph'],
  ['Step 2-3 · 沉浸式多模态 AI 模拟面试舱', 'Step 2-3 · Immersive Multimodal AI Interview Room'],
  ['Step 4-5 · 问题级精细复盘 & 弱项再练', 'Step 4-5 · Fine-Grained STAR Review & Retraining'],
  ['Step 1 · 岗位胜任力本体与考核权重配置', 'Step 1 · Job Competency Ontology & Weight Configuration'],
  ['Step 2-3 · 海量简历智能初筛 & 多语种并发邀约', 'Step 2-3 · Batch Resume Screening & Multilingual Invites'],
  ['Step 5 · 人类面试官终审裁量与留痕（Human-in-the-Loop）', 'Step 5 · Human Interviewer Final Decision & Audit Trail'],
  ['vLLM 百人高并发压测 · 四流消融实测 · 信创合规与科研底座', 'vLLM 100-User Concurrency Lab · 4-Stream Ablation · Compliance & Research'],
  ['SWC2027 软创赛核心技术底座 · 实测指标交互验证大屏', 'SWC2027 Core Tech Stack · Interactive Benchmark Verification Dashboard'],
  ['不同并发规模下首字响应时延（TTFT）对比曲线', 'Time-To-First-Token (TTFT) Latency Across Concurrency Scales'],
  ['PagedAttention 分页 KV 缓存物理块拓扑', 'PagedAttention Physical KV-Cache Block Topology'],
  ['四流多模态一致性核查消融实验交互台', '4-Stream Cross-Modal Consistency Ablation Lab'],
  ['NextView 四层多模态智能技术架构（点击层级查看公式）', 'NextView 4-Layer Multimodal Architecture (Click Layer for Formulas)'],
  ['中国电子广西长城信创 · 简历敏感信息实时脱敏沙盒', 'CEC GreatWall Compliance · Live PII Desensitization Sandbox'],
  ['实时合规审计与双端流转日志（SQLite 持久化）', 'Real-Time Compliance Audit & Dual-Loop Logs'],
  ['项目团队 6 篇国际顶会/顶刊论文与 3 项已授权国家发明专利映射矩阵', '6 Top-Venue Research Papers & 3 Authorized National Patents'],
  ['移动端五环节智能招聘测评体验台', 'Mobile 5-Stage Smart Assessment Experience'],
  ['AI 笔试刷题助手 · 实时单元测试与分步思路引导', 'AI Coding Assistant · Live Unit Tests & Step-by-Step Hints'],
  ['牛客风在线判题 · 真实 Python 沙盒执行', 'Online Judge · Live Python Sandbox'],
  ['人脸 68 点微运动 & ROI 感知窗', '68-Point Facial Micro-Motion & ROI Viewport'],
  ['非接触式 rPPG 脉搏波（式 4-1）', 'Non-Contact CHROM rPPG Pulse (Eq 4-1)'],
  ['SQI 高置信 · 生理参考有效', 'SQI High Confidence · Physiological Signal Valid'],
  ['SQI 低置信 · 已自动屏蔽生理权重', 'Low SQI · Physiological Weight Auto-Gated'],
  ['实时口头填充词监测（呃/啊/那个）', 'Live Filler-Word Monitor (um/uh/fillers)'],
  ['STAR 结构化实时要点监测', 'Real-Time STAR Structure Tracker'],
  ['三级渐进式动态追问状态机', 'MIR 3-Stage Progressive Probing FSM'],
  ['L1 · 基础流利度诊断', 'L1 · Fluency & Baseline Check'],
  ['L2 · 人岗经历关联深挖', 'L2 · Resume-JD Deep Probing'],
  ['L3 · 高压反事实压力推理', 'L3 · Counterfactual Stress Probing'],
  ['情绪自适应步长公式 · Eq (3-2)', 'Emotion-Adaptive Pacing · Eq (3-2)'],
  ['难度步长与焦虑波动实时曲线', 'Live Difficulty vs. Anxiety Curve'],
  ['你的应答（支持语音转写或文字输入）', 'Your Response (Voice ASR or Keyboard)'],
  ['防作弊风险核验面板', 'Anti-Cheating Verification Panel'],
  ['四流多模态回答一致性 & rPPG 心率同步时间轴（式 4-2）', '4-Stream Cross-Modal Consistency & rPPG Timeline (Eq 4-2)'],
  ['VideoMiner 可回溯证据片段与建议追问', 'VideoMiner Traceable Evidence Clips & Suggested Follow-Ups'],
  ['CatMind 360° 能力与性格行为画像', 'CatMind 360° Competency & Personality Radar'],
  ['优势维度与客观证据', 'Verified Strengths & Evidence'],
  ['待提升 / 需核实劣势维度', 'Areas to Improve / Verify'],
  ['切换复核候选人：', 'Switch Candidate: '],
  ['推理引擎与信创合规配置', 'Inference Engine & Compliance Settings'],
  ['内置 MIR 状态机引擎', 'Built-in MIR State-Machine Engine'],
  ['真实大模型 API 模式', 'Live OpenAI-Compatible LLM Mode'],
  ['信创合规与招聘伦理护栏状态：正常运行', 'Compliance & Hiring Ethics Guardrail: Active'],
  ['人岗语义与技能图谱联合匹配分', 'Semantic + Knowledge Graph Match Score'],
  ['DocDB 视觉版面区块分割与语义树', 'DocDB Visual Layout Block Segmentation'],
  ['简历未充分佐证 · 薄弱胜任力优先追问节点', 'Unverified / Weak Competency Nodes to Probe'],
  ['自动生成的本场 MIR 定制考纲（4 轮递进）', 'Auto-Generated 4-Round MIR Interview Syllabus'],
  ['快速载入样例简历：', 'Load Sample Resume: '],
  ['简历原文 & 隐私脱敏切换', 'Resume Text & PII Masking Toggle'],
  ['目标岗位 JD 描述', 'Target Job Description (JD)'],
  ['Video-MMMU 三阶段胜任力画像', 'Video-MMMU 3-Stage Competency Radar'],
  ['Video-MMMU 三阶段能力雷达', 'Video-MMMU 3-Stage Radar'],
  ['MIR 情绪自适应追问实训增益对照（300+ 人次实测）', 'MIR Emotion-Adaptive Training Gain (300+ Participants)'],
  ['近期模拟面试与复盘存档', 'Recent Mock Interviews & Review Archives'],
  ['逐题精细复盘与 AI 高分改写示范', 'Question-by-Question STAR Audit & AI Rewrites'],
  ['专属薄弱能力项定制题单', 'Targeted Weak-Point Retraining Drills'],
  ['面试录制回放与关键事件打点时间轴', 'Session Replay & Key Event Timeline'],
  ['自定义岗位胜任力模型（ω_k）与防作弊护栏', 'Custom Competency Weights (ω_k) & Anti-Cheating Policy'],
  ['智能初筛与自动分流转化漏斗', 'Smart Resume Screening Conversion Funnel'],
  ['人岗匹配度自动过滤阈值调节器（Formula 3-1）', 'Match Cutoff Threshold Slider (Formula 3-1)'],
  ['候选人初筛与 AI 面试证据队列', 'Candidate Screening & Evidence Queue'],
  ['简历深挖面', 'Resume Deep-Dive'],
  ['技术专业面', 'Technical Round'],
  ['高压压力面', 'Stress Interview'],
  ['无领导群面', 'Group Discussion'],
  ['HR 综合面', 'HR Screening'],
  ['业务高管面', 'Executive Round'],
  ['跨境外语面', 'Multilingual / EN'],
  ['人工智能算法', 'AI & Algorithms'],
  ['后端架构研发', 'Backend Architecture'],
  ['前端与交互开发', 'Frontend Engineering'],
  ['测试与云计算运维', 'QA & Cloud DevOps'],
  ['通信与硬件芯片', 'Telecom & Hardware'],
  ['互联网产品与运营', 'Product & Operations'],
  ['金融科技与银行管培', 'FinTech & Banking'],
  ['市场营销与人力行政', 'Marketing & HR'],
  ['文化传媒与师范教育', 'Media & Education'],
  ['医疗健康与科研考核', 'Healthcare & Research'],
  ['华为 AI 算法工程师校招真题卷', 'Huawei AI Algorithm Campus Exam Pack'],
  ['字节跳动后端架构师 AI 模拟真题', 'ByteDance Backend Architect Mock Pack'],
  ['桂林银行“兴星计划”金融科技专项真题', 'Guilin Bank "Xingxing Plan" FinTech Pack'],
  ['腾讯 C++ / 音视频实时引擎模拟真题', 'Tencent C++ / Real-Time AV Engine Pack'],
  ['百度前端工程师 AI 模拟真题卷', 'Baidu Frontend Engineer Mock Pack'],
  ['阿里巴巴 Java 研发工程师模拟真题', 'Alibaba Java Engineer Mock Pack'],
  ['互联网产品与运营 AI 模拟真题卷', 'Internet Product & Growth Ops Mock Pack'],
  ['美团测试开发与稳定性工程真题', 'Meituan QA & Reliability Engineering Pack'],
  ['长鑫存储 / 通信硬件综合模拟真题', 'CXMT / Telecom Hardware Mock Pack'],
  ['美的集团校招无领导小组讨论真题卷', 'Midea Group Leaderless Discussion Pack'],
  ['阿斯利康医疗健康与科研胜任力真题', 'AstraZeneca Healthcare & Research Pack'],
  ['L3 高压深挖', 'L3 Stress Probe'],
  ['L3 高压压力', 'L3 Stress'],
  ['L2 综合胜任', 'L2 Competency'],
  ['L2 工程深挖', 'L2 Engineering'],
  ['L2 商业洞察', 'L2 Business'],
  ['L2 专业深挖', 'L2 Technical'],
  ['L2 群面协同', 'L2 Group'],
  ['L2 科研严谨', 'L2 Research'],
  ['多模态推理', 'Multimodal Reasoning'],
  ['模型量化', 'Quantization'],
  ['系统吞吐', 'Throughput'],
  ['高并发', 'High Concurrency'],
  ['Redis缓存击穿', 'Redis Cache'],
  ['分布式事务', 'Distributed Tx'],
  ['微服务', 'Microservices'],
  ['乡村振兴金融', 'Rural FinTech'],
  ['数字化风控', 'Digital Risk'],
  ['客户沟通', 'Client Comm'],
  ['合规意识', 'Compliance'],
  ['低时延传输', 'Low-Latency'],
  ['内存管理', 'Memory Mgmt'],
  ['协程调度', 'Coroutines'],
  ['Canvas性能', 'Canvas Perf'],
  ['流式SSE渲染', 'SSE Streaming'],
  ['JVM调优', 'JVM Tuning'],
  ['高可用', 'High Avail'],
  ['事务隔离', 'Tx Isolation'],
  ['消息队列', 'Message Queue'],
  ['数据归因', 'Attribution'],
  ['商业化定价', 'Monetization'],
  ['A/B实验', 'A/B Testing'],
  ['双边平台', 'Two-Sided'],
  ['全链路压测', 'Load Testing'],
  ['自动化回归', 'Auto Regression'],
  ['混沌工程', 'Chaos Eng'],
  ['监控告警', 'Observability'],
  ['信号处理', 'Signal Proc'],
  ['嵌入式', 'Embedded'],
  ['信创适配', 'Domestic OS'],
  ['抗干扰', 'Noise Immunity'],
  ['无领导群面', 'Group Case'],
  ['框架破局', 'Structuring'],
  ['时间控制', 'Time Control'],
  ['观点收敛', 'Consensus'],
  ['学术规范', 'Academic Rigor'],
  ['实验设计', 'Exp Design'],
  ['合规伦理', 'Ethics'],
  ['数据可复现', 'Reproducibility'],
  ['桂林银行', 'Guilin Bank'],
  ['华为', 'Huawei'],
  ['字节跳动', 'ByteDance'],
  ['腾讯', 'Tencent'],
  ['百度', 'Baidu'],
  ['阿里巴巴', 'Alibaba'],
  ['美团', 'Meituan'],
  ['长鑫存储', 'CXMT'],
  ['美的集团', 'Midea'],
  ['阿斯利康', 'AstraZeneca'],
  ['中国电子广西长城', 'CEC GreatWall'],
  ['北京师范大学', 'Beijing Normal Univ.'],
  ['澳门城市大学', 'CityU Macau'],
  ['南太平洋大学孔院', 'USP Confucius Inst.'],
  ['北京邮电大学', 'BUPT'],
  ['陈思远', 'Chen Siyuan'],
  ['赵明轩', 'Zhao Mingxuan'],
  ['林嘉禾', 'Lin Jiahe'],
  ['陆子航', 'Lu Zihang'],
  ['周明伟', 'Zhou Mingwei'],
  ['题目数', 'Questions'],
  ['人岗匹配度', 'Match Score'],
  ['能力素质', 'Competency'],
  ['跨模态一致性', 'Consistency'],
  ['综合表现评分', 'Overall Score'],
  ['综合复盘分', 'Review Score'],
  ['语音填充词与心率', 'Fillers & Heart Rate'],
  ['次填充词', 'fillers'],
  ['均心率', 'Avg HR'],
  ['高度一致', 'High Consistency'],
  ['一致可信', 'Consistent'],
  ['基本一致', 'Moderate'],
  ['待核实细节', 'Needs Verification'],
  ['待 HR 终审', 'Pending HR Review'],
  ['待 HR 复核', 'Pending HR Review'],
  ['推荐复试', 'Recommended'],
  ['智能初筛自动过滤', 'Auto-Filtered'],
  ['处待核实线索', ' cues to verify'],
  ['S 项目背景', 'S Situation'],
  ['T 个人职责', 'T Task'],
  ['A 行动方案', 'A Action'],
  ['R 量化成果', 'R Result'],
  ['S 背景', 'S Context'],
  ['T 职责', 'T Role'],
  ['A 方案', 'A Action'],
  ['R 量化', 'R Result'],
  ['模拟真题卷', 'Mock Exam Pack'],
  ['模拟真题', 'Mock Pack'],
  ['多模态大模型与推理系统算法工程师', 'Multimodal LLM & Inference Algorithm Engineer'],
  ['桂林银行“兴星计划”乡村振兴金融科技专项人才', 'Guilin Bank "Xingxing Plan" Rural FinTech Specialist'],
  ['跨境多语种 AI 产品与解决方案顾问', 'Cross-Border Multilingual AI Product Consultant'],
  ['某重点理工高校 · 计算机学院', 'Key Polytechnic Univ. · CS'],
  ['软件工程（本科）', 'Software Engineering (B.Eng.)'],
  ['电信工程及管理（本科）', 'Telecom Eng. & Mgmt (B.Eng.)'],
  ['金融科技（本科）', 'FinTech (B.S.)'],
  ['数据科学（本科）', 'Data Science (B.S.)'],
  ['市场营销（本科）', 'Marketing (B.A.)'],
  ['候选人初筛简历关键词匹配度较高（88.2 分），基础概念阐述流利。但 CatMind 四流核查与 VideoMiner 关键帧定位在第 3–4 轮项目深挖中发现 2 处前后口径差异线索（涉及核心代码独立贡献比例与并发压测规模），同步伴随语速骤降与心率攀升（76→106 BPM，SQI 0.85）。遵循以人为本伦理护栏，系统已打包 2 段可回溯视频证据与核实追问供 HR 复试人工复核。', 'Strong initial keyword match (88.2) and fluent concepts, yet CatMind 4-stream & VideoMiner detected 2 cross-turn inconsistencies in Rounds 3–4 (solo ownership scope & concurrency benchmark), paired with speech slowdown and HR rise (76→106 BPM, SQI 0.85). Per ethics guardrails, 2 traceable video clips & follow-up prompts are packaged for human HR verification.'],
  ['候选人工程实践扎实，在 MIR 三级压力追问中对 vLLM PagedAttention 块调度与显存碎片治理阐述逻辑严密，全程跨模态一致性高达 94.2%，rPPG 心率在压力题下仅小幅波动（71→78 BPM，SQI 0.89 高置信），抗压从容度优秀，强烈建议直接进入技术终面。', 'Solid engineering depth. Explained vLLM PagedAttention block scheduling cleanly under MIR L3 stress probing with 94.2% cross-modal consistency and steady rPPG (71→78 BPM, SQI 0.89). Strongly recommended for final technical round.'],
  ['候选人具备扎实的金融科技数据分析能力与一线基层网点调研经历，在桂林银行“兴星计划”五环节测评（视频面+语音评测+认知游戏+简答+形象核验）中总分位列前 8%，基层服务意愿真诚，沟通清晰富有共情力。', 'Strong FinTech analytics and field branch research. Ranked Top 8% across Guilin Bank 5-stage mobile assessment with clear, empathetic bilingual communication.'],
  ['替考 / 帮答核验：', 'Impersonation Check: '],
  ['搜答案 / 念稿核验：', 'Script / Cheating Check: '],
  ['切屏 / 录屏监听：', 'Screen-Switch Monitor: '],
  ['无异常（单人独立出镜）', 'Normal (Single Verified Candidate)'],
  ['无异常（声纹相似度 0.96，全程单人出镜）', 'Normal (Voiceprint 0.96, Single Candidate)'],
  ['无异常（视线聚焦自然，无切屏/外设搜题行为）', 'Normal (Natural Gaze, No External Lookup)'],
  ['提示关注（06:18-06:52 视线短暂向右上方偏移 3.4 秒，无切屏记录）', 'Attention Cue (Brief 3.4s gaze shift at 06:18–06:52, 0 tab switches)'],
  ['1 次短暂失焦（未触发录屏/外设作弊）', '1 brief focus loss (No screen recording/cheating)'],
  ['0 次切屏 / 0 次截屏录屏', '0 Tab Switches / 0 Screen Captures'],
  ['0 次切屏', '0 Tab Switches'],
  ['风险等级标准：', 'Risk Rubric: '],
  ['无风险（信息属实/无切屏/单人独立作答） · 低风险（偶发失焦或视线偏移，建议关注） · 高风险（身份不符/多人协助/外设搜题）。', 'No Risk (Verified identity, 0 switches) · Low Risk (Brief gaze shift, review cue) · High Risk (Identity mismatch / multi-person / lookup).'],
  ['待核实线索 #1 · 职责边界前后表述差异', 'Verify Cue #1 · Ownership Scope Discrepancy'],
  ['待核实线索 #2 · 量化指标口径模糊', 'Verify Cue #2 · Benchmark Scope Ambiguity'],
  ['前序陈述 / 简历声明', 'Resume / Prior Round Claim'],
  ['当前时间窗回答原话', 'Flagged Window Transcript'],
  ['推送给人类面试官的针对性核实追问', 'AI-Suggested Human Verification Follow-Ups'],
  ['CatMind 整场综合评语：', 'CatMind Whole-Session Summary: '],
  ['rPPG 平均心率 & 置信', 'Avg rPPG HR & SQI'],
  ['Video-MMMU 三阶', 'Video-MMMU 3-Stage'],
  ['面试时长与日期', 'Duration & Date'],
  ['灰色圆点 = SQI < 0.45 低置信已自动屏蔽生理权重', 'Gray dot = Low SQI (<0.45), physiological weight auto-gated'],
  ['CVPR 跨层抑幻觉 · ICCV VideoMiner · 准确率 97.99%', 'CVPR Attention Reallocation · ICCV VideoMiner · 97.99% Acc.'],
  ['NextView AI 面试官', 'NextView AI Interviewer'],
  ['当前追问层级：', 'Active Tier: '],
  ['L1 基础流利度诊断', 'L1 Fluency Baseline'],
  ['L2 人岗关联深挖', 'L2 Deep Probing'],
  ['L3 高压反事实追问', 'L3 Stress Probing'],
  ['填充词计数 · 停顿诊断 · 基础事实核验', 'Filler count · Pause check · Baseline facts'],
  ['技术方案取舍 · 参数口径 · 个人职责边界', 'Trade-offs · Metrics scope · Solo ownership'],
  ['极端故障 · 资源受限 · 临场应变核查', 'Edge failures · Resource caps · Adaptability'],
  ['当前难度 d_t', 'Current Level d_t'],
  ['当前句', 'Current turn'],
  ['0.7–4.0 Hz CHROM 正交投影', '0.7–4.0 Hz CHROM Orthogonal Projection'],
  ['建议按 STAR 依次展开：S 项目背景 → T 个人职责 → A 核心方案 → R 量化成果。', 'Structure via STAR: Situation → Task → Action → Quantified Result.'],
  ['请用语音或文字回答当前面试官问题（支持 Ctrl/⌘ + Enter 快捷提交）...', 'Answer via voice ASR or keyboard (Ctrl/⌘ + Enter to submit)...'],
  ['请先点击上方「开启全真模拟面试」...', 'Click "Start Live AI Interview" above first...'],
  ['段切片', ' clips'],
  ['已完结追问记录', 'Completed Turns'],
  ['本场已完结追问记录', 'Completed Turns'],
  ['已完成', 'Completed'],
  ['轮', ' turns'],
  ['推荐点击候选人', 'Tip: Click candidate'],
  ['查看 VideoMiner 定位的 2 处跨轮次陈述矛盾证据切片与 97.99% 精度四流核查曲线。', 'to inspect 2 VideoMiner contradiction clips & the 97.99% 4-stream curve.'],
  ['核心算法与模型能力', 'Core Systems & Models'],
  ['应聘：', 'Applying: '],
  ['引擎：', 'Engine: '],
  ['NextView MIR 状态机引擎', 'NextView MIR Engine'],
  ['压力面', 'Stress Round'],
  ['方向', 'Track'],
  ['AI 算法工程师', 'AI Algorithm Engineer'],
  ['环节 1 · AI 视频面试', 'Stage 1 · AI Video Interview'],
  ['环节 2 · 语音评测', 'Stage 2 · Speech Fluency Eval'],
  ['环节 3 · 认知游戏测评', 'Stage 3 · Stroop Cognitive Game'],
  ['环节 4 · 专业简答题', 'Stage 4 · Situational Short Answer'],
  ['环节 5 · 职业形象核验', 'Stage 5 · Professional Verification'],
  ['跳至此环节 →', 'Jump Here →'],
  ['模拟并发数：', 'Simulated Concurrency: '],
];

const HAS_CJK = /[\u4e00-\u9fa5]/;

export function translateZhToEn(raw: string): string {
  if (!raw || !HAS_CJK.test(raw)) return raw;
  const trimmed = raw.trim();
  if (EXACT_MAP[trimmed]) {
    return raw.replace(trimmed, EXACT_MAP[trimmed]);
  }
  let out = raw;
  for (const [zh, en] of PHRASE_RULES) {
    if (out.includes(zh)) {
      out = out.split(zh).join(en);
    }
  }
  // Safe numeric-unit regex replacements (never corrupts multi-char Chinese words!)
  out = out
    .replace(/(\d+)\s*分钟/g, '$1 min')
    .replace(/(\d+)\s*人/g, '$1 users')
    .replace(/(\d+(?:\.\d+)?)\s*分(?![钟布])/g, '$1 pts')
    .replace(/(\d+)\s*次/g, '$1×')
    .replace(/(\d+(?:\.\d+)?)\s*秒/g, '$1s');
  return out;
}

const originalTextMap = new WeakMap<Text, string>();
const appliedEnMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<Element, string>();
const appliedPlaceholderMap = new WeakMap<Element, string>();

let observer: MutationObserver | null = null;
let currentMode: 'zh' | 'en' = 'zh';

function processTextNode(node: Text) {
  const parentTag = node.parentElement?.tagName;
  if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'TEXTAREA' || parentTag === 'CODE') {
    return;
  }
  const val = node.nodeValue || '';
  if (!val.trim()) return;

  if (currentMode === 'en') {
    if (appliedEnMap.get(node) === val) return;
    if (!HAS_CJK.test(val)) return;
    const translated = translateZhToEn(val);
    if (translated !== val) {
      originalTextMap.set(node, val);
      appliedEnMap.set(node, translated);
      node.nodeValue = translated;
    }
  } else {
    const orig = originalTextMap.get(node);
    const applied = appliedEnMap.get(node);
    if (orig !== undefined && applied === node.nodeValue) {
      node.nodeValue = orig;
    }
    appliedEnMap.delete(node);
    originalTextMap.delete(node);
  }
}

function processElementAttrs(el: Element) {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const ph = el.getAttribute('placeholder');
    if (ph) {
      if (currentMode === 'en') {
        if (appliedPlaceholderMap.get(el) === ph) return;
        if (!HAS_CJK.test(ph)) return;
        const tr = translateZhToEn(ph);
        if (tr !== ph) {
          originalPlaceholderMap.set(el, ph);
          appliedPlaceholderMap.set(el, tr);
          el.setAttribute('placeholder', tr);
        }
      } else {
        const orig = originalPlaceholderMap.get(el);
        const applied = appliedPlaceholderMap.get(el);
        if (orig !== undefined && applied === ph) {
          el.setAttribute('placeholder', orig);
        }
        appliedPlaceholderMap.delete(el);
        originalPlaceholderMap.delete(el);
      }
    }
  }
}

function walkAndTranslate(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    processTextNode(cur as Text);
  }
  if (root instanceof Element || root instanceof Document) {
    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(processElementAttrs);
  }
}

export function setGlobalDomLanguage(lang: 'zh' | 'en') {
  currentMode = lang;
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title =
    lang === 'en'
      ? 'NextView · Immersive Multimodal Smart Interview & Career System'
      : 'NextView 职鉴 · 沉浸式多模态智能面试与职业能力提升系统';

  const root = document.getElementById('root');
  if (!root) return;

  if (observer) {
    observer.disconnect();
    observer = null;
  }

  walkAndTranslate(root);

  if (lang === 'en') {
    observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          processTextNode(m.target as Text);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === Node.TEXT_NODE) processTextNode(n as Text);
            else if (n.nodeType === Node.ELEMENT_NODE) {
              processElementAttrs(n as Element);
              walkAndTranslate(n);
            }
          });
        }
      }
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
  }
}
