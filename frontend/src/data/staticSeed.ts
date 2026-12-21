// Auto-synced clean static seed data for GitHub Pages / offline browser mode (zero PII, zero server info)
export const STATIC_SEED = {
  "metrics": {
    "registered_users": 36420,
    "active_web_users": 17850,
    "universities": 312,
    "enterprises": 108,
    "questions_count": 52400,
    "satisfaction_rate": 98.0,
    "consistency_accuracy": 97.99,
    "ttft_100_concurrent": 1.06,
    "auto_filter_rate": 42.0,
    "situational_gain": 18.4,
    "countries_covered": 11
  },
  "domains": [
    {
      "id": "ai_algo",
      "name": "人工智能算法",
      "name_en": "AI & Algorithms",
      "category": "技术研发领域",
      "count": 6840
    },
    {
      "id": "backend",
      "name": "后端架构研发",
      "name_en": "Backend Architecture",
      "category": "技术研发领域",
      "count": 7520
    },
    {
      "id": "frontend",
      "name": "前端与交互开发",
      "name_en": "Frontend Engineering",
      "category": "技术研发领域",
      "count": 5610
    },
    {
      "id": "qa_ops",
      "name": "测试与云计算运维",
      "name_en": "QA & Cloud DevOps",
      "category": "技术研发领域",
      "count": 4380
    },
    {
      "id": "telecom_hw",
      "name": "通信与硬件芯片",
      "name_en": "Telecom & Hardware",
      "category": "技术研发领域",
      "count": 4120
    },
    {
      "id": "product_ops",
      "name": "互联网产品与运营",
      "name_en": "Product & Operations",
      "category": "商业职能领域",
      "count": 6250
    },
    {
      "id": "finance_bank",
      "name": "金融科技与银行管培",
      "name_en": "FinTech & Banking",
      "category": "商业职能领域",
      "count": 5490
    },
    {
      "id": "marketing_hr",
      "name": "市场营销与人力行政",
      "name_en": "Marketing & HR",
      "category": "商业职能领域",
      "count": 4620
    },
    {
      "id": "media_edu",
      "name": "文化传媒与师范教育",
      "name_en": "Media & Education",
      "category": "公共专业领域",
      "count": 3950
    },
    {
      "id": "med_research",
      "name": "医疗健康与科研考核",
      "name_en": "Healthcare & Research",
      "category": "公共专业领域",
      "count": 3620
    }
  ],
  "scenarios": [
    {
      "id": "resume_deep",
      "name": "简历深挖面",
      "name_en": "Resume Deep-Dive",
      "focus": "经历真实性 · 职责边界 · 量化产出"
    },
    {
      "id": "tech_pro",
      "name": "技术专业面",
      "name_en": "Technical Round",
      "focus": "算法深度 · 架构权衡 · 工程排障"
    },
    {
      "id": "stress",
      "name": "高压压力面",
      "name_en": "Stress Interview",
      "focus": "抗压情绪稳定 · 反事实边界应变"
    },
    {
      "id": "group",
      "name": "无领导群面",
      "name_en": "Group Discussion",
      "focus": "团队角色定位 · 推动共识与破局"
    },
    {
      "id": "hr",
      "name": "HR 综合面",
      "name_en": "HR Screening",
      "focus": "求职动机 · 文化契合 · 职业规划"
    },
    {
      "id": "exec",
      "name": "业务高管面",
      "name_en": "Executive Round",
      "focus": "商业洞察 · 宏观视野 · 价值闭环"
    },
    {
      "id": "english",
      "name": "跨境外语面",
      "name_en": "Multilingual / English",
      "focus": "粤/普/英跨语种流畅专业表达"
    }
  ],
  "company_papers": [
    {
      "id": "paper-huawei-algo",
      "company": "华为",
      "logo_text": "HW",
      "accent": "#DC2626",
      "title": "华为 AI 算法工程师校招真题卷",
      "domain": "ai_algo",
      "scenario": "tech_pro",
      "question_count": 214,
      "difficulty": "L3 高压深挖",
      "tags": [
        "多模态推理",
        "KV Cache",
        "模型量化",
        "系统吞吐"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "请用 STAR 结构简述你在简历中主导的推理加速或大模型微调项目，并说明你的独立贡献边界。",
          "anchors": [
            "项目背景",
            "独立职责",
            "技术选型",
            "量化指标"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "在多并发长上下文推理场景下，PagedAttention 相比连续显存预分配为什么能将显存碎片率降低 60% 以上？块大小 B_blk 选得过大或过小分别会带来什么代价？",
          "anchors": [
            "非连续物理块",
            "内部碎片 vs 访存开销",
            "前缀共享"
          ]
        },
        {
          "tier": "L3 高压反事实",
          "q": "假设大促或校招高峰突然涌入 120 路并发视频面试请求，单机显存逼近上限且 TTFT 飙升至 4 秒，在不能立刻加卡的前提下，你如何在 10 分钟内给出止损降级方案？",
          "anchors": [
            "动态批处理限流",
            "KV 量化/换出",
            "前缀缓存复用",
            "熔断观测"
          ]
        }
      ]
    },
    {
      "id": "paper-bytedance-be",
      "company": "字节跳动",
      "logo_text": "BD",
      "accent": "#2563EB",
      "title": "字节跳动后端架构师 AI 模拟真题",
      "domain": "backend",
      "scenario": "resume_deep",
      "question_count": 240,
      "difficulty": "L3 高压深挖",
      "tags": [
        "高并发",
        "Redis缓存击穿",
        "分布式事务",
        "微服务"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "你在项目里提到 QPS 提升了 3 倍，请拆解当时的业务流量特征、瓶颈定位手段和具体的架构改造动作。",
          "anchors": [
            "压测基线",
            "Profiling工具",
            "核心瓶颈",
            "真实提升口径"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "如果缓存层与数据库双写出现短暂不一致，你在高并发写场景下会选延迟双删、Binlog 异步同步还是分布式锁？为什么？",
          "anchors": [
            "一致性权衡",
            "吞吐影响",
            "幂等补偿"
          ]
        },
        {
          "tier": "L3 高压反事实",
          "q": "上线后凌晨 2 点监控报警显示下游 RPC 延迟抖动导致线程池打满、全站雪崩，你会按什么优先级执行排查与止血？",
          "anchors": [
            "快速回滚/熔断",
            "隔离降级",
            "根因复盘"
          ]
        }
      ]
    },
    {
      "id": "paper-guilin-bank",
      "company": "桂林银行",
      "logo_text": "GLB",
      "accent": "#0D9488",
      "title": "桂林银行“兴星计划”金融科技专项真题",
      "domain": "finance_bank",
      "scenario": "hr",
      "question_count": 68,
      "difficulty": "L2 综合胜任",
      "tags": [
        "乡村振兴金融",
        "数字化风控",
        "客户沟通",
        "合规意识"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "你如何理解商业银行服务县域经济与乡村振兴中的数字化普惠金融价值？",
          "anchors": [
            "县域痛点",
            "数字普惠",
            "岗位契合度"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "请举一个你在高压截止日期前协调多方资源并按期交付的经历，当时遇到最大的阻力是什么？",
          "anchors": [
            "跨方协同",
            "冲突化解",
            "量化结果"
          ]
        },
        {
          "tier": "L3 情境拓展",
          "q": "如果基层网点员工对新上线的智能风控审批系统存在抵触心理，认为增加了操作负担，你会如何推动落地？",
          "anchors": [
            "同理倾听",
            "痛点简化",
            "标杆示范",
            "培训反馈"
          ]
        }
      ]
    },
    {
      "id": "paper-tencent-cpp",
      "company": "腾讯",
      "logo_text": "TX",
      "accent": "#0284C7",
      "title": "腾讯 C++ / 音视频实时引擎模拟真题",
      "domain": "backend",
      "scenario": "tech_pro",
      "question_count": 232,
      "difficulty": "L3 高压深挖",
      "tags": [
        "WebRTC",
        "低时延传输",
        "内存管理",
        "协程调度"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "请说明实时视频面试场景中端到端时延由哪些环节构成，如何将弱网下的音画同步误差控制在 150ms 以内？",
          "anchors": [
            "采集编码",
            "抖动缓冲",
            "时间戳同步"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "在多路并发音视频流解码与特征提取时，如何避免频繁内存拷贝与锁竞争导致的帧率抖动？",
          "anchors": [
            "零拷贝环形队列",
            "无锁设计",
            "批处理流水线"
          ]
        },
        {
          "tier": "L3 高压反事实",
          "q": "校园网高峰丢包率飙升到 15%，视频画面出现明显马赛克并影响人脸关键点检测，你会如何设计自适应码率与质量门控降级？",
          "anchors": [
            "SVC分层编码",
            "优先保音频",
            "质量门控SQI"
          ]
        }
      ]
    },
    {
      "id": "paper-baidu-fe",
      "company": "百度",
      "logo_text": "DU",
      "accent": "#1D4ED8",
      "title": "百度前端工程师 AI 模拟真题卷",
      "domain": "frontend",
      "scenario": "tech_pro",
      "question_count": 243,
      "difficulty": "L2 工程深挖",
      "tags": [
        "React 19",
        "Canvas性能",
        "流式SSE渲染",
        "WebRTC"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "在 AI 流式对话与实时曲线可视化同屏高频刷新场景下，如何避免 React 频繁重渲染导致的掉帧？",
          "anchors": [
            "状态隔离",
            "requestAnimationFrame",
            "Canvas离屏渲染"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "浏览器端直接基于摄像头像素做 30fps 的 ROI 颜色均值提取时，如何控制主线程开销并防止内存泄漏？",
          "anchors": [
            "降采样Canvas",
            "Web Worker",
            "TypedArray复用"
          ]
        },
        {
          "tier": "L3 情境拓展",
          "q": "如果面试官在国产信创浏览器环境下反映视频流无法录制或字体异常，你如何建立跨端兼容与优雅降级策略？",
          "anchors": [
            "能力探测",
            "MimeType回退",
            "国产字体栈"
          ]
        }
      ]
    },
    {
      "id": "paper-alibaba-java",
      "company": "阿里巴巴",
      "logo_text": "ALI",
      "accent": "#EA580C",
      "title": "阿里巴巴 Java 研发工程师模拟真题",
      "domain": "backend",
      "scenario": "stress",
      "question_count": 186,
      "difficulty": "L3 高压压力",
      "tags": [
        "JVM调优",
        "高可用",
        "事务隔离",
        "消息队列"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "请讲述一次你排查线上性能抖动或 Full GC 频繁触发的真实案例。",
          "anchors": [
            "监控告警",
            "堆转储分析",
            "参数调优",
            "复盘预防"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "消息队列积压 50 万条简历解析任务时，如何保证高优先级校招岗位先消费且不发生重复入库？",
          "anchors": [
            "优先级队列",
            "幂等去重键",
            "弹性扩容"
          ]
        },
        {
          "tier": "L3 高压反事实",
          "q": "如果评审质疑你简历上的系统并发数据是本地单机 Mock 测出来的而非真实流量，你如何用可验证的工程指标回应？",
          "anchors": [
            "冷静不辩解",
            "复现压测拓扑",
            "诚实边界与补证"
          ]
        }
      ]
    },
    {
      "id": "paper-bytedance-pm",
      "company": "字节跳动",
      "logo_text": "PM",
      "accent": "#7C3AED",
      "title": "互联网产品与运营 AI 模拟真题卷",
      "domain": "product_ops",
      "scenario": "exec",
      "question_count": 146,
      "difficulty": "L2 商业洞察",
      "tags": [
        "数据归因",
        "商业化定价",
        "A/B实验",
        "双边平台"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "面向求职者 C 端与企业 HR B 端的双边 AI 面试平台，如何设计冷启动与免费增值转化漏斗？",
          "anchors": [
            "C端普惠引流",
            "B端按需计费",
            "双边数据飞轮"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "上线新版本后学生模拟面试完播率上升了 12%，但月卡付费转化反而下降 1.5%，你会如何做数据归因？",
          "anchors": [
            "分群拆解",
            "免费权益边界",
            "留存周期观察"
          ]
        },
        {
          "tier": "L3 情境拓展",
          "q": "如果竞争对手宣布永久免费开放基础模拟面试，你的差异化护城河和应对打法是什么？",
          "anchors": [
            "5万+真题图谱",
            "MIR深度追问壁垒",
            "B端直通复核闭环"
          ]
        }
      ]
    },
    {
      "id": "paper-meituan-qa",
      "company": "美团",
      "logo_text": "MT",
      "accent": "#CA8A04",
      "title": "美团测试开发与稳定性工程真题",
      "domain": "qa_ops",
      "scenario": "tech_pro",
      "question_count": 219,
      "difficulty": "L2 工程深挖",
      "tags": [
        "全链路压测",
        "自动化回归",
        "混沌工程",
        "监控告警"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "如何为一个集成了语音流、视频流和大模型流式推理的系统设计端到端自动化压测方案？",
          "anchors": [
            "虚拟并发流",
            "TTFT分位统计",
            "掉线率监控"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "大模型输出具有非确定性，在 CI/CD 回归测试中你如何验证追问逻辑和评分口径没有发生退化？",
          "anchors": [
            "基准评测集",
            "确定性断言+LLM裁判",
            "漂移告警"
          ]
        }
      ]
    },
    {
      "id": "paper-cxmt-hw",
      "company": "长鑫存储",
      "logo_text": "CXMT",
      "accent": "#0F766E",
      "title": "长鑫存储 / 通信硬件综合模拟真题",
      "domain": "telecom_hw",
      "scenario": "resume_deep",
      "question_count": 92,
      "difficulty": "L2 专业深挖",
      "tags": [
        "信号处理",
        "嵌入式",
        "信创适配",
        "抗干扰"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "请说明带通滤波与频谱主峰信噪比评估（SQI）在微弱生理信号提取中的作用。",
          "anchors": [
            "0.7-4.0Hz带通",
            "运动伪影抑制",
            "信噪比门控"
          ]
        },
        {
          "tier": "L2 细节追问",
          "q": "国产化信创终端在算力与指令集受限时，端云协同推理应如何切分前端预处理与云端推理任务？",
          "anchors": [
            "端侧轻量ROI",
            "云端vLLM推理",
            "隐私数据脱敏"
          ]
        }
      ]
    },
    {
      "id": "paper-intl-en",
      "company": "Global / QMUL",
      "logo_text": "EN",
      "accent": "#4F46E5",
      "title": "International Multilingual & Cross-Border Interview Pack",
      "domain": "media_edu",
      "scenario": "english",
      "question_count": 128,
      "difficulty": "L2 Bilingual",
      "tags": [
        "English Fluency",
        "Cross-Cultural",
        "STAR Method",
        "GBA Bilingual"
      ],
      "sample_questions": [
        {
          "tier": "L1 Foundation",
          "q": "Could you walk me through a technically challenging project from your resume using the STAR framework, highlighting your individual impact?",
          "anchors": [
            "Situation",
            "Task",
            "Action",
            "Quantified Result"
          ]
        },
        {
          "tier": "L2 Deep Probing",
          "q": "How did you resolve conflicting priorities when collaborating across multicultural or multidisciplinary teammates?",
          "anchors": [
            "Communication",
            "Alignment",
            "Measurable Outcome"
          ]
        },
        {
          "tier": "L3 Counterfactual",
          "q": "Suppose your key metric drops by 20% right before an international client demo. Walk me through your triage and communication plan.",
          "anchors": [
            "Calm Triage",
            "Root Cause",
            "Stakeholder Transparency"
          ]
        }
      ]
    },
    {
      "id": "paper-midea-group",
      "company": "美的集团",
      "logo_text": "MD",
      "accent": "#0284C7",
      "title": "美的集团校招无领导小组讨论真题卷",
      "domain": "marketing_hr",
      "scenario": "group",
      "question_count": 84,
      "difficulty": "L2 群面协同",
      "tags": [
        "无领导群面",
        "框架破局",
        "时间控制",
        "观点收敛"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "在无领导小组讨论中，如果出现两位同学持续争执导致偏题且仅剩 8 分钟，你会扮演什么角色如何拉回主线？",
          "anchors": [
            "结构化总结",
            "尊重双方诉求",
            "锚定核心目标"
          ]
        }
      ]
    },
    {
      "id": "paper-az-med",
      "company": "阿斯利康",
      "logo_text": "AZ",
      "accent": "#9333EA",
      "title": "阿斯利康医疗健康与科研胜任力真题",
      "domain": "med_research",
      "scenario": "resume_deep",
      "question_count": 76,
      "difficulty": "L2 科研严谨",
      "tags": [
        "学术规范",
        "实验设计",
        "合规伦理",
        "数据可复现"
      ],
      "sample_questions": [
        {
          "tier": "L1 基础确认",
          "q": "请介绍你参与科研课题中最关键的一次消融实验设计，如何排除混杂变量并验证结论稳健性？",
          "anchors": [
            "控制变量",
            "统计显著性",
            "伦理合规边界"
          ]
        }
      ]
    }
  ],
  "knowledge_graph": {
    "nodes": [
      {
        "id": "hub",
        "name": "NextView\n胜任力本体",
        "category": 0,
        "symbolSize": 56,
        "value": "52,400+ 真题"
      },
      {
        "id": "d_ai",
        "name": "AI 算法研发",
        "category": 1,
        "symbolSize": 40,
        "value": "6,840 题"
      },
      {
        "id": "d_be",
        "name": "后端高并发",
        "category": 1,
        "symbolSize": 40,
        "value": "7,520 题"
      },
      {
        "id": "d_fe",
        "name": "前端与交互",
        "category": 1,
        "symbolSize": 36,
        "value": "5,610 题"
      },
      {
        "id": "d_fin",
        "name": "金融科技/银行",
        "category": 2,
        "symbolSize": 38,
        "value": "5,490 题"
      },
      {
        "id": "d_pm",
        "name": "产品与运营",
        "category": 2,
        "symbolSize": 38,
        "value": "6,250 题"
      },
      {
        "id": "d_edu",
        "name": "教育与跨境多语",
        "category": 3,
        "symbolSize": 34,
        "value": "3,950 题"
      },
      {
        "id": "s_mir",
        "name": "MIR 三级追问",
        "category": 4,
        "symbolSize": 30,
        "value": "Easy-to-Hard"
      },
      {
        "id": "s_star",
        "name": "STAR 量化成果",
        "category": 4,
        "symbolSize": 30,
        "value": "结构完备度"
      },
      {
        "id": "s_vllm",
        "name": "vLLM 并发架构",
        "category": 4,
        "symbolSize": 28,
        "value": "1.06s TTFT"
      },
      {
        "id": "s_rppg",
        "name": "rPPG 与一致性",
        "category": 4,
        "symbolSize": 28,
        "value": "97.99% 准确率"
      },
      {
        "id": "s_risk",
        "name": "金融合规与风控",
        "category": 4,
        "symbolSize": 28,
        "value": "兴星计划"
      },
      {
        "id": "s_en",
        "name": "粤/普/英多语种",
        "category": 4,
        "symbolSize": 28,
        "value": "11国覆盖"
      }
    ],
    "links": [
      {
        "source": "hub",
        "target": "d_ai"
      },
      {
        "source": "hub",
        "target": "d_be"
      },
      {
        "source": "hub",
        "target": "d_fe"
      },
      {
        "source": "hub",
        "target": "d_fin"
      },
      {
        "source": "hub",
        "target": "d_pm"
      },
      {
        "source": "hub",
        "target": "d_edu"
      },
      {
        "source": "d_ai",
        "target": "s_mir"
      },
      {
        "source": "d_ai",
        "target": "s_vllm"
      },
      {
        "source": "d_ai",
        "target": "s_rppg"
      },
      {
        "source": "d_be",
        "target": "s_vllm"
      },
      {
        "source": "d_be",
        "target": "s_star"
      },
      {
        "source": "d_fe",
        "target": "s_star"
      },
      {
        "source": "d_fe",
        "target": "s_rppg"
      },
      {
        "source": "d_fin",
        "target": "s_risk"
      },
      {
        "source": "d_fin",
        "target": "s_star"
      },
      {
        "source": "d_pm",
        "target": "s_star"
      },
      {
        "source": "d_pm",
        "target": "s_mir"
      },
      {
        "source": "d_edu",
        "target": "s_en"
      },
      {
        "source": "d_edu",
        "target": "s_mir"
      }
    ]
  },
  "sample_resumes": [
    {
      "id": "res-bupt-algo",
      "label": "样例 1 · AI 算法工程师（北邮本科生）",
      "target_role": "AI 算法工程师（多模态推理方向）",
      "target_company": "华为 / 字节跳动",
      "raw_text": "姓名：陈思远 | 手机：13800138001 | 邮箱：chensiyuan@example.edu.cn | 身份证号：11010820040518001X\n住址：北京市海淀区西土城路10号示范高校学十公寓\n\n【教育背景】\n北京邮电大学 国际学院 电信工程及管理专业（本科，2023.09 - 2027.06）\nGPA：3.86 / 4.0（专业前 5%），北京市自然科学基金“启研”计划项目成员，主修数据结构、深度学习、计算机网络、分布式系统。\n\n【科研与工程经历】\n1. NextView 多模态智能面试引擎研发（核心算法成员，2025.09 - 2026.11）\n- 职责边界：独立负责多轮动态追问状态机设计与 vLLM 高并发推理网关部署。\n- 技术栈：PyTorch, vLLM, PagedAttention, FastAPI, Python, WebRTC, OpenCV。\n- 量化产出：通过分页 KV 缓存与公共 Prompt 前缀零拷贝共享，在 100 路并发压测下将 TTFT 从 16.8s 降低至 1.06s，吞吐量提升 5.8 倍；设计情绪自适应难度步长控制器，使测试集情境题平均分提升 18.4%。\n\n2. 多版式简历结构化信息抽取系统（项目负责人，2025.03 - 2025.08）\n- 职责边界：负责视觉版面区块切分流水线与实体对齐评分公式实现。\n- 技术栈：Python, Transformer, PDF Layout Parsing, Docker, Redis。\n- 量化产出：构建 1,200 份双栏复杂简历测试集，单份解析耗时 < 1.15s，字段抽取 F1 达 94.2%。\n\n【奖项与技能】\n技能清单：Python, C++, PyTorch, vLLM, Linux, SQL, Docker, Git。英语 CET-6 618 分。",
      "jd_text": "岗位名称：AI 算法工程师（多模态与大模型推理方向）\n岗位职责：\n1. 负责多模态大模型（视频/语音/文本）推理评估与多轮对话交互优化；\n2. 负责基于 vLLM / TensorRT-LLM 的高并发低时延推理加速与 KV Cache 内存优化；\n3. 参与非结构化文档解析、知识图谱检索对齐及线上稳定性治理。\n任职要求：\n- 熟练掌握 Python、PyTorch、Transformer 架构及分布式推理框架（vLLM 等）；\n- 具备真实高并发性能调优经验，能清晰说明压测口径与量化收益；\n- 了解多模态幻觉抑制、长视频关键帧定位或模型量化（FP8/INT4）者优先；\n- 具备良好的工程表达与高压情境排障能力。"
    },
    {
      "id": "res-guilin-fintech",
      "label": "样例 2 · 金融科技管培生（桂林银行兴星计划）",
      "target_role": "“兴星计划”乡村振兴金融科技专项人才",
      "target_company": "桂林银行",
      "raw_text": "姓名：林嘉禾 | 手机：13900139002 | 邮箱：linjiahe_fin@example.com | 身份证号：45030220041103002X\n住址：广西壮族自治区桂林市秀峰区示范大道88号\n\n【教育背景】\n北京师范大学 经济与工商管理学院 金融科技方向（本科，2023.09 - 2027.06）\n专业排名 8/95，获校级一等奖学金、全国大学生金融创新大赛省级一等奖。\n\n【实习与实践经历】\n1. 某股份制商业银行普惠金融部实习生（2026.06 - 2026.09）\n- 职责边界：协助撰写县域涉农小微企业信用评分看板需求文档，参与 18 家基层网点调研访谈。\n- 技术栈：SQL, Python Pandas, Tableau, Excel 数据透视。\n- 量化产出：梳理 4,500 条小微贷后预警指标，将报表人工汇总耗时由 2 天缩短至 2.5 小时。\n\n2. 高校数字就业与金融科普志愿服务队长（2025.04 - 2026.05）\n- 职责边界：统筹 12 名志愿者开展 6 场基层金融反诈与数智求职宣讲，对接地方单位。\n- 量化产出：累计覆盖 650+ 群众与在校生，满意度调查达 97.5%。\n\n【技能与证书】\nPython, SQL, 银行从业资格证（个人理财）, 英语六级 575, 普通话一级乙等, 粤语流利。",
      "jd_text": "岗位名称：桂林银行“兴星计划”乡村振兴金融科技专项人才\n岗位职责：\n1. 参与县域普惠金融数字化产品推广、数据分析与基层网点运营赋能；\n2. 协助建立小微及涉农业务风控指标监控与客户画像体系；\n3. 具备优秀跨部门沟通协调能力与服务乡村振兴的强烈意愿。\n任职要求：\n- 熟悉 SQL、Python 数据分析及金融合规风控基础；\n- 沟通清晰真诚，抗压稳定性强，接受基层轮岗与高强度项目推进；\n- 熟悉普通话/粤语多语沟通或有商业银行实习经历者优先。"
    },
    {
      "id": "res-pm-ops",
      "label": "样例 3 · 互联网 AI 产品运营（成长型简历）",
      "target_role": "AI 产品经理 / 增长运营",
      "target_company": "字节跳动 / 美团",
      "raw_text": "姓名：周予安 | 手机：13700137003 | 邮箱：zhouyuan_pm@example.com\n住址：北京市朝阳区示范街道东大街12号\n\n【教育背景】\n北京邮电大学 数字媒体与设计艺术学院 信息管理与信息系统（本科，2023.09 - 2027.06）\nGPA：3.62 / 4.0，校学生会新媒体中心副主任。\n\n【项目与校园实践】\n1. 校园求职互助小程序运营负责人（2025.10 - 2026.08）\n- 职责边界：负责社群拉新、日常题库内容整理与基础用户反馈收集。\n- 工具栈：Figma, Axure, Excel, 飞书多维表格。\n- 量化产出：搭建 700+ 人高校内测社群，组织 4 场求职经验分享会，单篇推文最高阅读 8,500+。\n\n2. AI 智能教育工具用户调研课题（核心成员，2025.05 - 2025.09）\n- 职责边界：设计问卷并参与访谈，整理用户痛点报告 1 份。\n- 量化产出：回收有效问卷 835 份。\n\n【技能】\n原型设计 Figma, 需求文档 PRD/MRD 撰写, 用户访谈, 基础数据分析。",
      "jd_text": "岗位名称：AI 产品经理 / 商业化增长运营\n岗位职责：\n1. 负责 C 端求职实训与 B 端企业招聘 SaaS 双边产品的需求分析与迭代规划；\n2. 设计免费增值定价模型、A/B 实验漏斗归因与核心留存增长策略；\n3. 能够联动算法与研发团队把复杂技术转化为清晰易用的产品体验。\n任职要求：\n- 具备扎实的 A/B 实验归因、SQL 自主取数与商业化指标拆解能力；\n- 有完整的 0-1 产品上线与指标闭环案例，逻辑条理清晰；\n- 对大模型交互产品、教育或人力资源 SaaS 赛道有深度思考。"
    }
  ],
  "coding_problems": [
    {
      "id": "code-lru-kv",
      "title": "vLLM 分页 KV 缓存块淘汰器（LRU Block Manager）",
      "difficulty": "中等",
      "tag": "大模型系统 · 华为/字节高频",
      "acceptance": "48.6%",
      "description": "在 vLLM PagedAttention 调度器中，显存被划分为固定大小的物理块。请实现一个支持 O(1) 时间复杂度 `get(block_id)`、`put(block_id, prefix_hash)` 及公共前缀引用计数保护（ref_count > 0 的块不可淘汰）的分页块缓存管理器。",
      "starter_code": "class PagedKVBlockCache:\n    def __init__(self, capacity: int):\n        self.capacity = capacity\n        # TODO: 使用哈希表 + 双向链表实现 O(1) 块分配与淘汰\n        self.cache = {}\n        self.ref_count = {}\n\n    def acquire_prefix(self, block_id: int) -> bool:\n        if block_id in self.cache:\n            self.ref_count[block_id] = self.ref_count.get(block_id, 0) + 1\n            return True\n        return False\n\n    def allocate(self, block_id: int, prefix_hash: str) -> bool:\n        # 请补充淘汰逻辑：仅淘汰 ref_count == 0 的最久未使用块\n        self.cache[block_id] = prefix_hash\n        self.ref_count.setdefault(block_id, 0)\n        return True\n",
      "hints": [
        "步骤 1（数据结构）：维护 `OrderedDict` 存储当前未被引用的空闲可淘汰块队列（Free Pool），同时用字典保存活跃引用计数 `ref_count`。",
        "步骤 2（零拷贝共享）：当多个并发面试会话共享同一岗位的 System Prompt 时，直接递增对应 `prefix_hash` 块的 `ref_count`，避免重复申请物理显存。",
        "步骤 3（边界条件）：当活跃块数达到 `capacity` 且 Free Pool 为空时，触发请求抢占/换出策略而非覆盖活跃块。"
      ],
      "reference_solution": "from collections import OrderedDict\n\nclass PagedKVBlockCache:\n    def __init__(self, capacity: int):\n        self.capacity = capacity\n        self.blocks = {}\n        self.ref_count = {}\n        self.evictable = OrderedDict()  # ref_count == 0 的 LRU 队列\n\n    def acquire_prefix(self, block_id: int) -> bool:\n        if block_id not in self.blocks:\n            return False\n        self.ref_count[block_id] += 1\n        self.evictable.pop(block_id, None)\n        return True\n\n    def release(self, block_id: int) -> None:\n        if block_id in self.ref_count and self.ref_count[block_id] > 0:\n            self.ref_count[block_id] -= 1\n            if self.ref_count[block_id] == 0:\n                self.evictable[block_id] = True\n\n    def allocate(self, block_id: int, prefix_hash: str) -> bool:\n        if block_id in self.blocks:\n            self.acquire_prefix(block_id)\n            return True\n        if len(self.blocks) >= self.capacity:\n            if not self.evictable:\n                return False  # 显存满，需触发调度排队\n            victim, _ = self.evictable.popitem(last=False)\n            del self.blocks[victim]\n            del self.ref_count[victim]\n        self.blocks[block_id] = prefix_hash\n        self.ref_count[block_id] = 1\n        return True\n",
      "complexity": "时间复杂度 O(1)，空间复杂度 O(capacity)，完全消除连续显存预分配碎片。"
    },
    {
      "id": "code-rppg-sqi",
      "title": "滑动窗口 rPPG 频谱信噪比（SQI）门控检测",
      "difficulty": "简单",
      "tag": "信号处理 · 多模态算法",
      "acceptance": "62.1%",
      "description": "给定一段 0.7Hz~4.0Hz 带通滤波后的功率谱数组 `power`（索引对应等间隔频率点）与主峰半宽 `delta`，请计算主脉搏频率窗口能量占全频带总能量的比例 SQI，并判断是否超过置信门限 `tau=0.45`。",
      "starter_code": "def compute_sqi(power: list[float], delta: int = 2, tau: float = 0.45) -> dict:\n    # TODO: 寻找主峰索引 f0，计算 [f0-delta, f0+delta] 能量占比\n    pass\n",
      "hints": [
        "步骤 1：使用前缀和或直接切片计算总能量 `total = sum(p * p for p in power)`（注意防除零保护）。",
        "步骤 2：找到最大幅值下标 `peak_idx`，将窗口边界裁剪到 `[0, len(power)-1]`。",
        "步骤 3：返回 `sqi` 与 `trusted = sqi >= tau`，低置信时自动屏蔽生理权重，守住伦理合规边界。"
      ],
      "reference_solution": "def compute_sqi(power: list[float], delta: int = 2, tau: float = 0.45) -> dict:\n    if not power:\n        return {\"sqi\": 0.0, \"trusted\": False, \"peak_idx\": -1}\n    total_energy = sum(p * p for p in power)\n    if total_energy <= 1e-12:\n        return {\"sqi\": 0.0, \"trusted\": False, \"peak_idx\": 0}\n    peak_idx = max(range(len(power)), key=lambda i: power[i])\n    left = max(0, peak_idx - delta)\n    right = min(len(power), peak_idx + delta + 1)\n    peak_energy = sum(power[i] * power[i] for i in range(left, right))\n    sqi = round(peak_energy / total_energy, 4)\n    return {\"sqi\": sqi, \"trusted\": sqi >= tau, \"peak_idx\": peak_idx}\n",
      "complexity": "时间复杂度 O(N)，空间复杂度 O(1)。"
    },
    {
      "id": "code-intervals-videominer",
      "title": "VideoMiner 关键证据时间窗合并与定位",
      "difficulty": "中等",
      "tag": "长视频定位 · 字节/腾讯高频",
      "acceptance": "54.3%",
      "description": "多模态一致性核查器在整场面试长视频中检测到若干异常时间窗 `[start_sec, end_sec, risk_score]`。请将重叠或间隔 ≤ 5 秒的证据片段合并为连续复核区间，并保留区间内最高风险分，按风险分降序返回前 K 个待核实切片。",
      "starter_code": "def merge_evidence_windows(windows: list[list[float]], gap: float = 5.0, top_k: int = 3):\n    # windows 元素形如 [start, end, risk_score]\n    pass\n",
      "hints": [
        "步骤 1：先按 `start_sec` 升序排序。",
        "步骤 2：遍历区间，若当前 `start <= prev_end + gap`，则合并区间并更新 `end = max(prev_end, end)` 与 `risk = max(prev_risk, risk)`。",
        "步骤 3：按 `risk` 降序排序取前 `top_k`，推送至 HR 复核侧栏。"
      ],
      "reference_solution": "def merge_evidence_windows(windows: list[list[float]], gap: float = 5.0, top_k: int = 3):\n    if not windows:\n        return []\n    ordered = sorted(windows, key=lambda x: (x[0], x[1]))\n    merged = [list(ordered[0])]\n    for start, end, risk in ordered[1:]:\n        last = merged[-1]\n        if start <= last[1] + gap:\n            last[1] = max(last[1], end)\n            last[2] = max(last[2], risk)\n        else:\n            merged.append([start, end, risk])\n    merged.sort(key=lambda x: x[2], reverse=True)\n    return merged[:top_k]\n",
      "complexity": "时间复杂度 O(N log N)，空间复杂度 O(N)。"
    }
  ],
  "enterprise_jobs": [
    {
      "id": "job-algo-2027",
      "title": "多模态大模型与推理系统算法工程师（2027 校招）",
      "department": "AI 基础架构与算法部",
      "location": "北京 · 海淀",
      "languages": [
        "普通话",
        "English"
      ],
      "applicants_total": 10240,
      "parsed_avg_sec": 1.08,
      "auto_filtered_pct": 42.3,
      "hard_skill_gamma": 0.25,
      "hard_skills": [
        "PyTorch",
        "vLLM",
        "Python",
        "多模态推理",
        "Linux"
      ],
      "anti_cheat": {
        "gaze_monitor": true,
        "screen_switch": true,
        "voiceprint_verify": true
      },
      "weights": [
        {
          "key": "tech_depth",
          "label": "技术深度与原理",
          "weight": 0.28
        },
        {
          "key": "project_truth",
          "label": "项目真实贡献度",
          "weight": 0.24
        },
        {
          "key": "logic_comm",
          "label": "逻辑表达与 STAR",
          "weight": 0.18
        },
        {
          "key": "stress_adapt",
          "label": "高压应变稳定性",
          "weight": 0.16
        },
        {
          "key": "team_collab",
          "label": "协作与成长潜力",
          "weight": 0.14
        }
      ]
    },
    {
      "id": "job-guilin-xx",
      "title": "桂林银行“兴星计划”乡村振兴金融科技专项人才",
      "department": "总行数字金融与普惠事业部",
      "location": "广西 · 桂林 / 县域网点",
      "languages": [
        "普通话",
        "粤语"
      ],
      "applicants_total": 11480,
      "parsed_avg_sec": 0.96,
      "auto_filtered_pct": 42.0,
      "hard_skill_gamma": 0.2,
      "hard_skills": [
        "SQL",
        "数据分析",
        "普惠金融",
        "合规风控",
        "客户沟通"
      ],
      "anti_cheat": {
        "gaze_monitor": true,
        "screen_switch": true,
        "voiceprint_verify": true
      },
      "weights": [
        {
          "key": "tech_depth",
          "label": "金融与数智素养",
          "weight": 0.22
        },
        {
          "key": "project_truth",
          "label": "实践经历真实度",
          "weight": 0.2
        },
        {
          "key": "logic_comm",
          "label": "沟通亲和与表达",
          "weight": 0.24
        },
        {
          "key": "stress_adapt",
          "label": "抗压与基层适应",
          "weight": 0.2
        },
        {
          "key": "team_collab",
          "label": "团队协作与服务意愿",
          "weight": 0.14
        }
      ]
    },
    {
      "id": "job-gba-en",
      "title": "跨境多语种 AI 产品与解决方案顾问（大湾区/出海）",
      "department": "国际业务与大湾区事业部",
      "location": "深圳 / 澳门 / 海外",
      "languages": [
        "普通话",
        "粤语",
        "English"
      ],
      "applicants_total": 3860,
      "parsed_avg_sec": 1.12,
      "auto_filtered_pct": 39.5,
      "hard_skill_gamma": 0.22,
      "hard_skills": [
        "English",
        "PRD设计",
        "数据分析",
        "跨文化沟通",
        "SaaS"
      ],
      "anti_cheat": {
        "gaze_monitor": true,
        "screen_switch": true,
        "voiceprint_verify": true
      },
      "weights": [
        {
          "key": "tech_depth",
          "label": "产品与行业洞察",
          "weight": 0.22
        },
        {
          "key": "project_truth",
          "label": "落地成果真实度",
          "weight": 0.2
        },
        {
          "key": "logic_comm",
          "label": "多语种表达逻辑",
          "weight": 0.26
        },
        {
          "key": "stress_adapt",
          "label": "临场商务应变",
          "weight": 0.18
        },
        {
          "key": "team_collab",
          "label": "跨文化协作倾向",
          "weight": 0.14
        }
      ]
    }
  ],
  "enterprise_candidates": [
    {
      "id": "cand-001",
      "name": "陈思远",
      "school": "北京邮电大学 · 国际学院",
      "major": "电信工程及管理（本科）",
      "job_id": "job-algo-2027",
      "job_title": "多模态大模型与推理系统算法工程师",
      "language": "普通话 / English",
      "match_score": 94.6,
      "overall_score": 91.8,
      "status": "待 HR 终审",
      "decision": "pending",
      "decision_note": "",
      "interview_date": "2026-12-19 14:20",
      "duration_min": 18,
      "consistency_status": "高度一致",
      "consistency_score": 94.2,
      "rppg_avg_bpm": 74,
      "rppg_avg_sqi": 0.89,
      "anti_cheat": {
        "level": "无风险",
        "impersonation": "无异常（声纹相似度 0.96，全程单人出镜）",
        "reading_script": "无异常（视线聚焦自然，无切屏/外设搜题行为）",
        "screen_switch": "0 次切屏 / 0 次截屏录屏"
      },
      "summary": "候选人工程实践扎实，在 MIR 三级压力追问中对 vLLM PagedAttention 块调度与显存碎片治理阐述逻辑严密，全程跨模态一致性高达 94.2%，rPPG 心率在压力题下仅小幅波动（71→78 BPM，SQI 0.89 高置信），抗压从容度优秀，强烈建议直接进入技术终面。",
      "radar": [
        {
          "name": "技术深度",
          "score": 94
        },
        {
          "name": "项目真实度",
          "score": 96
        },
        {
          "name": "逻辑表达",
          "score": 90
        },
        {
          "name": "抗压应变",
          "score": 92
        },
        {
          "name": "团队协作",
          "score": 88
        },
        {
          "name": "岗位契合",
          "score": 95
        }
      ],
      "catmind_personality": {
        "communication_style": "结构化工程导向（STAR 完备度 96%）",
        "stress_resilience": "高韧性（压力反问下语速平稳，无显著停顿）",
        "collaboration_tendency": "主动对齐接口与量化验收标准",
        "video_mmmu": {
          "perception": 93,
          "comprehension": 92,
          "adaptation": 90
        }
      },
      "strengths": [
        {
          "dim": "核心系统调优能力",
          "detail": "在 L2/L3 连续追问中准确拆解块大小 B_blk 权衡与前缀 KV 零拷贝机制，并给出 100 路并发 TTFT 1.06s 完整压测拓扑与监控指标。"
        },
        {
          "dim": "陈述高度自洽",
          "detail": "简历声明与整场 5 轮追问细节完全吻合，声调平缓自信，未出现前后口径漂移。"
        }
      ],
      "weaknesses": [
        {
          "dim": "超大规模跨机房容灾经验",
          "detail": "多机多卡 RDMA 故障切换方面以理论推导为主，缺少生产级千卡集群排障案例，建议终面定向了解学习迁移速度。"
        }
      ],
      "timeline": {
        "timestamps": [
          "00:45",
          "01:30",
          "02:15",
          "03:10",
          "04:05",
          "05:00",
          "06:18",
          "06:52",
          "07:40",
          "08:35",
          "09:20",
          "10:15",
          "11:10",
          "12:05",
          "13:00"
        ],
        "text_semantic": [
          0.93,
          0.94,
          0.92,
          0.95,
          0.91,
          0.93,
          0.9,
          0.92,
          0.94,
          0.95,
          0.93,
          0.91,
          0.94,
          0.96,
          0.95
        ],
        "audio_prosody": [
          0.12,
          0.1,
          0.14,
          0.11,
          0.16,
          0.13,
          0.19,
          0.17,
          0.12,
          0.1,
          0.13,
          0.15,
          0.11,
          0.09,
          0.1
        ],
        "micro_motion": [
          0.1,
          0.11,
          0.13,
          0.12,
          0.15,
          0.14,
          0.18,
          0.16,
          0.12,
          0.11,
          0.12,
          0.14,
          0.11,
          0.1,
          0.09
        ],
        "rppg_bpm": [
          71,
          72,
          73,
          72,
          75,
          74,
          78,
          77,
          74,
          73,
          72,
          75,
          74,
          72,
          71
        ],
        "sqi": [
          0.89,
          0.91,
          0.88,
          0.9,
          0.87,
          0.89,
          0.86,
          0.88,
          0.91,
          0.9,
          0.89,
          0.87,
          0.9,
          0.92,
          0.91
        ],
        "consistency": [
          0.94,
          0.95,
          0.93,
          0.95,
          0.91,
          0.93,
          0.89,
          0.91,
          0.94,
          0.95,
          0.93,
          0.92,
          0.95,
          0.96,
          0.96
        ]
      },
      "evidence_clips": [
        {
          "id": "ev-001-1",
          "window": "06:18 - 06:52",
          "type": "highlight",
          "label": "高光表现 · L3 反事实压力应对",
          "consistency": 0.91,
          "resume_claim": "简历声明：百人并发压测下 TTFT 压降至 1.06s。",
          "round_statement": "第 4 轮追问实录：“120 路峰值触发显存告警时，我优先开启公共系统 Prompt 前缀共享，并把非活跃会话 KV 块降级量化为 FP8，同时设置排队熔断阈值确保 0 掉线。”",
          "multimodal_cue": "语义逻辑严密 + 语速稳定（186 字/分）+ rPPG 78 BPM（SQI=0.88 高置信）",
          "suggested_followups": [
            "在 FP8 量化降级过程中，如何验证长对话推理质量没有出现幻觉退化？"
          ]
        }
      ]
    },
    {
      "id": "cand-002",
      "name": "赵明轩",
      "school": "某重点理工高校 · 计算机学院",
      "major": "软件工程（本科）",
      "job_id": "job-algo-2027",
      "job_title": "多模态大模型与推理系统算法工程师",
      "language": "普通话",
      "match_score": 88.2,
      "overall_score": 73.4,
      "status": "待核实细节",
      "decision": "pending",
      "decision_note": "",
      "interview_date": "2026-12-19 15:40",
      "duration_min": 16,
      "consistency_status": "2 处待核实线索",
      "consistency_score": 61.5,
      "rppg_avg_bpm": 88,
      "rppg_avg_sqi": 0.81,
      "anti_cheat": {
        "level": "低风险",
        "impersonation": "无异常（单人独立出镜）",
        "reading_script": "提示关注（06:18-06:52 视线短暂向右上方偏移 3.4 秒，无切屏记录）",
        "screen_switch": "1 次短暂失焦（未触发录屏/外设作弊）"
      },
      "summary": "候选人初筛简历关键词匹配度较高（88.2 分），基础概念阐述流利。但 CatMind 四流核查与 VideoMiner 关键帧定位在第 3–4 轮项目深挖中发现 2 处前后口径差异线索（涉及核心代码独立贡献比例与并发压测规模），同步伴随语速骤降与心率攀升（76→106 BPM，SQI 0.85）。遵循以人为本伦理护栏，系统已打包 2 段可回溯视频证据与核实追问供 HR 复试人工复核。",
      "radar": [
        {
          "name": "技术深度",
          "score": 74
        },
        {
          "name": "项目真实度",
          "score": 62
        },
        {
          "name": "逻辑表达",
          "score": 82
        },
        {
          "name": "抗压应变",
          "score": 68
        },
        {
          "name": "团队协作",
          "score": 80
        },
        {
          "name": "岗位契合",
          "score": 78
        }
      ],
      "catmind_personality": {
        "communication_style": "背诵准备度高，脱离预设模板后细节颗粒度下降",
        "stress_resilience": "中等偏紧（关键细节追问阶段心率升高 +24 BPM，填充词增多）",
        "collaboration_tendency": "偏向团队配合执行型角色",
        "video_mmmu": {
          "perception": 85,
          "comprehension": 74,
          "adaptation": 63
        }
      },
      "strengths": [
        {
          "dim": "基础框架概念清晰",
          "detail": "能够流畅说明 Transformer 注意力机制与常规 FastAPI 接口设计流程，基础表达礼貌得体。"
        }
      ],
      "weaknesses": [
        {
          "dim": "核心项目职责边界待核实",
          "detail": "简历声称“独立搭建 500 并发推理网关”，但在第 4 轮追问具体参数配置时改口为“复用师兄脚本仅修改了端口与日志”，需 HR/技术面试官在复试中核实真实代码贡献。"
        },
        {
          "dim": "反事实故障排查深度不足",
          "detail": "面对显存溢出边界问题停留在泛泛而谈，缺少可落地的定位步骤与指标口径。"
        }
      ],
      "timeline": {
        "timestamps": [
          "00:45",
          "01:30",
          "02:15",
          "03:10",
          "04:05",
          "05:00",
          "06:18",
          "06:52",
          "07:40",
          "08:35",
          "09:20",
          "10:15",
          "11:10",
          "12:05",
          "13:00"
        ],
        "text_semantic": [
          0.91,
          0.89,
          0.88,
          0.84,
          0.79,
          0.72,
          0.41,
          0.36,
          0.65,
          0.78,
          0.82,
          0.48,
          0.52,
          0.8,
          0.84
        ],
        "audio_prosody": [
          0.15,
          0.18,
          0.21,
          0.25,
          0.34,
          0.42,
          0.78,
          0.84,
          0.45,
          0.28,
          0.24,
          0.71,
          0.66,
          0.29,
          0.22
        ],
        "micro_motion": [
          0.12,
          0.16,
          0.19,
          0.22,
          0.29,
          0.38,
          0.81,
          0.79,
          0.41,
          0.25,
          0.21,
          0.68,
          0.62,
          0.24,
          0.19
        ],
        "rppg_bpm": [
          74,
          75,
          76,
          78,
          82,
          85,
          102,
          106,
          91,
          83,
          80,
          97,
          94,
          81,
          78
        ],
        "sqi": [
          0.86,
          0.88,
          0.84,
          0.82,
          0.79,
          0.81,
          0.85,
          0.83,
          0.78,
          0.82,
          0.31,
          0.79,
          0.82,
          0.86,
          0.87
        ],
        "consistency": [
          0.92,
          0.9,
          0.88,
          0.84,
          0.76,
          0.69,
          0.34,
          0.29,
          0.66,
          0.79,
          0.83,
          0.44,
          0.49,
          0.81,
          0.86
        ]
      },
      "evidence_clips": [
        {
          "id": "ev-002-1",
          "window": "06:18 - 06:52",
          "type": "verify",
          "label": "待核实线索 #1 · 职责边界前后表述差异（C_cons = 0.29）",
          "consistency": 0.29,
          "resume_claim": "简历 & 第 2 轮陈述：“我独立从零架构并上线了支持 500 并发的分布式推理网关，吞吐提升 4 倍。”",
          "round_statement": "第 4 轮细节深挖原话：“呃……那个网关其实主要是实验室师兄写好的框架，我当时主要负责写前端调用接口和跑通本地单路 Demo，具体吞吐数字是开会听到的。”",
          "multimodal_cue": "文本事实冲突（Sim_sem=0.36）+ 犹豫停顿 4.2s（填充词×5）+ 视线右移 + rPPG 升至 106 BPM（SQI=0.85 高置信）",
          "suggested_followups": [
            "请现场打开该项目的核心路由代码或画出模块时序图，明确区分你自己编写的模块与复用的框架代码。",
            "你个人亲手跑过的最大并发压测配置和实际观测指标具体是多少？"
          ]
        },
        {
          "id": "ev-002-2",
          "window": "10:15 - 11:10",
          "type": "verify",
          "label": "待核实线索 #2 · 量化指标口径模糊（C_cons = 0.44）",
          "consistency": 0.44,
          "resume_claim": "简历声明：“模型幻觉率下降 32%，人工复核成本减半。”",
          "round_statement": "第 5 轮追问原话：“那个 32% 主要是我们挑了 20 条样例自己看感觉好多了，没有跑正式的盲测集。”",
          "multimodal_cue": "语义支撑不足（Sim_sem=0.48）+ 语音基频抖动增强（注：09:20 处曾因低头导致 SQI=0.31，该瞬间生理权重已自动屏蔽）",
          "suggested_followups": [
            "如果让你重新设计一个科学可复现的幻觉评测集，你会如何定义样本规模、基线模型与评测指标？"
          ]
        }
      ]
    },
    {
      "id": "cand-003",
      "name": "林嘉禾",
      "school": "北京师范大学 · 经济与工商管理学院",
      "major": "金融科技（本科）",
      "job_id": "job-guilin-xx",
      "job_title": "桂林银行“兴星计划”乡村振兴金融科技专项人才",
      "language": "普通话 / 粤语",
      "match_score": 92.4,
      "overall_score": 89.5,
      "status": "推荐复试",
      "decision": "approved",
      "decision_note": "兴星计划五环节综合表现突出，粤普双语亲和力强，推荐直通总行终面。",
      "interview_date": "2026-12-18 10:15",
      "duration_min": 15,
      "consistency_status": "一致可信",
      "consistency_score": 91.8,
      "rppg_avg_bpm": 76,
      "rppg_avg_sqi": 0.86,
      "anti_cheat": {
        "level": "无风险",
        "impersonation": "无异常（实名核验与声纹匹配通过）",
        "reading_script": "无异常（自然交互，无念稿特征）",
        "screen_switch": "0 次切屏"
      },
      "summary": "候选人具备扎实的金融科技数据分析能力与一线基层网点调研经历，在桂林银行“兴星计划”五环节测评（视频面+语音评测+认知游戏+简答+形象核验）中总分位列前 8%，基层服务意愿真诚，沟通清晰富有共情力。",
      "radar": [
        {
          "name": "金融数智素养",
          "score": 89
        },
        {
          "name": "实践真实度",
          "score": 93
        },
        {
          "name": "沟通亲和力",
          "score": 95
        },
        {
          "name": "抗压与基层适应",
          "score": 88
        },
        {
          "name": "团队协作",
          "score": 91
        },
        {
          "name": "岗位契合",
          "score": 94
        }
      ],
      "catmind_personality": {
        "communication_style": "亲和清晰、善于用基层案例讲清专业指标",
        "stress_resilience": "稳定从容，面对网点抵触假设能提出分步共创方案",
        "collaboration_tendency": "高同理心跨部门推动型",
        "video_mmmu": {
          "perception": 91,
          "comprehension": 90,
          "adaptation": 88
        }
      },
      "strengths": [
        {
          "dim": "县域普惠场景理解深",
          "detail": "结合 18 家基层网点调研真实案例，准确提出小微贷后指标自动化降本路径。"
        },
        {
          "dim": "双语服务优势明显",
          "detail": "普通话与粤语流畅切换，极大契合广西及大湾区客户服务场景。"
        }
      ],
      "weaknesses": [
        {
          "dim": "复杂信贷风控建模深度",
          "detail": "目前偏重报表与规则预警，评分卡与机器学习反欺诈建模经验有待入职后系统培养。"
        }
      ],
      "timeline": {
        "timestamps": [
          "00:45",
          "01:30",
          "02:15",
          "03:10",
          "04:05",
          "05:00",
          "06:18",
          "06:52",
          "07:40",
          "08:35",
          "09:20",
          "10:15",
          "11:10",
          "12:05",
          "13:00"
        ],
        "text_semantic": [
          0.93,
          0.94,
          0.92,
          0.95,
          0.91,
          0.93,
          0.9,
          0.92,
          0.94,
          0.95,
          0.93,
          0.91,
          0.94,
          0.96,
          0.95
        ],
        "audio_prosody": [
          0.12,
          0.1,
          0.14,
          0.11,
          0.16,
          0.13,
          0.19,
          0.17,
          0.12,
          0.1,
          0.13,
          0.15,
          0.11,
          0.09,
          0.1
        ],
        "micro_motion": [
          0.1,
          0.11,
          0.13,
          0.12,
          0.15,
          0.14,
          0.18,
          0.16,
          0.12,
          0.11,
          0.12,
          0.14,
          0.11,
          0.1,
          0.09
        ],
        "rppg_bpm": [
          71,
          72,
          73,
          72,
          75,
          74,
          78,
          77,
          74,
          73,
          72,
          75,
          74,
          72,
          71
        ],
        "sqi": [
          0.89,
          0.91,
          0.88,
          0.9,
          0.87,
          0.89,
          0.86,
          0.88,
          0.91,
          0.9,
          0.89,
          0.87,
          0.9,
          0.92,
          0.91
        ],
        "consistency": [
          0.94,
          0.95,
          0.93,
          0.95,
          0.91,
          0.93,
          0.89,
          0.91,
          0.94,
          0.95,
          0.93,
          0.92,
          0.95,
          0.96,
          0.96
        ]
      },
      "evidence_clips": [
        {
          "id": "ev-003-1",
          "window": "04:05 - 05:00",
          "type": "highlight",
          "label": "高光表现 · 基层网点数字化落地破局思路",
          "consistency": 0.93,
          "resume_claim": "简历声明：参与 18 家基层网点访谈，将贷后汇总耗时从 2 天降至 2.5 小时。",
          "round_statement": "实录：“网点抵触新系统本质上是怕重复录入，我会先找 2 家试点网点把高频字段改成自动拉取，用真实省下的 1.5 小时说服大家推广。”",
          "multimodal_cue": "语义与经历高度一致 + 微笑亲和表情 + 心率平稳 75 BPM（SQI=0.87）",
          "suggested_followups": [
            "请分享你在试点推进中最难说服的一位网点负责人案例。"
          ]
        }
      ]
    },
    {
      "id": "cand-004",
      "name": "陆子航",
      "school": "澳门城市大学 · 数据科学学院",
      "major": "数据科学（本科）",
      "job_id": "job-gba-en",
      "job_title": "跨境多语种 AI 产品与解决方案顾问",
      "language": "普通话 / 粤语 / English",
      "match_score": 86.5,
      "overall_score": 81.2,
      "status": "待 HR 复核",
      "decision": "pending",
      "decision_note": "",
      "interview_date": "2026-12-18 16:50",
      "duration_min": 14,
      "consistency_status": "基本一致",
      "consistency_score": 82.4,
      "rppg_avg_bpm": 81,
      "rppg_avg_sqi": 0.82,
      "anti_cheat": {
        "level": "无风险",
        "impersonation": "无异常",
        "reading_script": "无异常",
        "screen_switch": "0 次切屏"
      },
      "summary": "候选人具备粤语、普通话、英语三语无缝切换能力，对大湾区 SaaS 产品逻辑理解清晰。在高压商业化指标归因环节略显紧张（04:05 处因侧头导致 SQI 降至 0.35，系统自动屏蔽该帧生理权重），整体表现达到复试线。",
      "radar": [
        {
          "name": "产品洞察",
          "score": 84
        },
        {
          "name": "成果真实度",
          "score": 82
        },
        {
          "name": "多语表达",
          "score": 92
        },
        {
          "name": "临场应变",
          "score": 76
        },
        {
          "name": "团队协作",
          "score": 85
        },
        {
          "name": "岗位契合",
          "score": 86
        }
      ],
      "catmind_personality": {
        "communication_style": "国际视野开阔，三语切换自然流畅",
        "stress_resilience": "中等（遇到数据反问初期略有卡顿，经 MIR 引导后迅速恢复）",
        "collaboration_tendency": "跨文化沟通协调者",
        "video_mmmu": {
          "perception": 86,
          "comprehension": 82,
          "adaptation": 78
        }
      },
      "strengths": [
        {
          "dim": "三语跨境交付能力",
          "detail": "中英粤三语专业表达均达到商务汇报水平，适合大湾区及海外职教客户对接。"
        }
      ],
      "weaknesses": [
        {
          "dim": "A/B 实验统计归因深度",
          "detail": "对留存与付费转化互斥实验的样本分流细节需进一步巩固。"
        }
      ],
      "timeline": {
        "timestamps": [
          "00:45",
          "01:30",
          "02:15",
          "03:10",
          "04:05",
          "05:00",
          "06:18",
          "06:52",
          "07:40",
          "08:35",
          "09:20",
          "10:15",
          "11:10",
          "12:05",
          "13:00"
        ],
        "text_semantic": [
          0.85,
          0.82,
          0.8,
          0.77,
          0.74,
          0.76,
          0.72,
          0.69,
          0.75,
          0.79,
          0.81,
          0.77,
          0.8,
          0.83,
          0.82
        ],
        "audio_prosody": [
          0.22,
          0.26,
          0.29,
          0.34,
          0.38,
          0.31,
          0.42,
          0.44,
          0.33,
          0.27,
          0.25,
          0.3,
          0.26,
          0.23,
          0.21
        ],
        "micro_motion": [
          0.18,
          0.22,
          0.24,
          0.28,
          0.33,
          0.27,
          0.36,
          0.38,
          0.29,
          0.24,
          0.21,
          0.26,
          0.23,
          0.2,
          0.18
        ],
        "rppg_bpm": [
          76,
          78,
          80,
          84,
          87,
          83,
          89,
          90,
          84,
          80,
          79,
          82,
          80,
          78,
          77
        ],
        "sqi": [
          0.83,
          0.85,
          0.81,
          0.79,
          0.35,
          0.77,
          0.82,
          0.8,
          0.84,
          0.86,
          0.85,
          0.81,
          0.83,
          0.86,
          0.85
        ],
        "consistency": [
          0.84,
          0.81,
          0.79,
          0.75,
          0.74,
          0.77,
          0.7,
          0.68,
          0.76,
          0.8,
          0.82,
          0.78,
          0.81,
          0.84,
          0.84
        ]
      },
      "evidence_clips": [
        {
          "id": "ev-004-1",
          "window": "04:05 - 04:40",
          "type": "info",
          "label": "信号质量门控触发示范（SQI = 0.35 < τ）",
          "consistency": 0.74,
          "resume_claim": "三语跨境产品方案演示经历。",
          "round_statement": "候选人此时间段因大幅侧头思考引发光照变化，rPPG SQI 降至 0.35。",
          "multimodal_cue": "系统自动触发门控屏蔽生理项权重，仅以语义与声学特征计分，避免光照伪影误判。",
          "suggested_followups": [
            "请在复试中进一步考察其独立搭建 SaaS 商业漏斗指标体系的经验。"
          ]
        }
      ]
    },
    {
      "id": "cand-005",
      "name": "周明伟",
      "school": "某应用型本科院校 · 工商管理",
      "major": "市场营销（本科）",
      "job_id": "job-algo-2027",
      "job_title": "多模态大模型与推理系统算法工程师",
      "language": "普通话",
      "match_score": 41.2,
      "overall_score": 46.0,
      "status": "智能初筛自动过滤",
      "decision": "filtered",
      "decision_note": "硬技能锚点覆盖率 0/5（缺 Python/PyTorch/vLLM），由 DocDB+图谱匹配自动归入不匹配池。",
      "interview_date": "未进入 AI 初面",
      "duration_min": 0,
      "consistency_status": "未面试",
      "consistency_score": 0,
      "rppg_avg_bpm": 0,
      "rppg_avg_sqi": 0,
      "anti_cheat": {
        "level": "无风险",
        "impersonation": "未开始",
        "reading_script": "未开始",
        "screen_switch": "未开始"
      },
      "summary": "简历经 DocDB 结构化解析后，与目标算法研发岗位硬技能锚点交集为空（|V_R ∩ V_J| / |V_J| = 0%），自动过滤以节省 HR 与算力开销，已自动推荐匹配度更高的“市场营销与运营”岗位。",
      "radar": [
        {
          "name": "技术深度",
          "score": 25
        },
        {
          "name": "项目真实度",
          "score": 68
        },
        {
          "name": "逻辑表达",
          "score": 72
        },
        {
          "name": "抗压应变",
          "score": 65
        },
        {
          "name": "团队协作",
          "score": 75
        },
        {
          "name": "岗位契合",
          "score": 32
        }
      ],
      "catmind_personality": {
        "communication_style": "未进入视频面试",
        "stress_resilience": "未进入视频面试",
        "collaboration_tendency": "偏向市场外联",
        "video_mmmu": {
          "perception": 0,
          "comprehension": 0,
          "adaptation": 0
        }
      },
      "strengths": [
        {
          "dim": "简历格式规范",
          "detail": "适合分流至市场营销或校园推广相关岗位。"
        }
      ],
      "weaknesses": [
        {
          "dim": "岗位硬技能缺失",
          "detail": "缺少编程、深度学习与系统开发经历，触发自动分流过滤。"
        }
      ],
      "timeline": {
        "timestamps": [
          "00:45",
          "01:30",
          "02:15",
          "03:10",
          "04:05",
          "05:00",
          "06:18",
          "06:52",
          "07:40",
          "08:35",
          "09:20",
          "10:15",
          "11:10",
          "12:05",
          "13:00"
        ],
        "text_semantic": [
          0.85,
          0.82,
          0.8,
          0.77,
          0.74,
          0.76,
          0.72,
          0.69,
          0.75,
          0.79,
          0.81,
          0.77,
          0.8,
          0.83,
          0.82
        ],
        "audio_prosody": [
          0.22,
          0.26,
          0.29,
          0.34,
          0.38,
          0.31,
          0.42,
          0.44,
          0.33,
          0.27,
          0.25,
          0.3,
          0.26,
          0.23,
          0.21
        ],
        "micro_motion": [
          0.18,
          0.22,
          0.24,
          0.28,
          0.33,
          0.27,
          0.36,
          0.38,
          0.29,
          0.24,
          0.21,
          0.26,
          0.23,
          0.2,
          0.18
        ],
        "rppg_bpm": [
          76,
          78,
          80,
          84,
          87,
          83,
          89,
          90,
          84,
          80,
          79,
          82,
          80,
          78,
          77
        ],
        "sqi": [
          0.83,
          0.85,
          0.81,
          0.79,
          0.35,
          0.77,
          0.82,
          0.8,
          0.84,
          0.86,
          0.85,
          0.81,
          0.83,
          0.86,
          0.85
        ],
        "consistency": [
          0.84,
          0.81,
          0.79,
          0.75,
          0.74,
          0.77,
          0.7,
          0.68,
          0.76,
          0.8,
          0.82,
          0.78,
          0.81,
          0.84,
          0.84
        ]
      },
      "evidence_clips": []
    }
  ],
  "vllm_benchmark": [
    {
      "concurrency": 10,
      "traditional_ttft": 1.15,
      "nextview_ttft": 0.42,
      "throughput": 615.4,
      "drop_rate": 0.0,
      "kv_util_trad": 38,
      "kv_util_nv": 91
    },
    {
      "concurrency": 25,
      "traditional_ttft": 2.4,
      "nextview_ttft": 0.51,
      "throughput": 1420.8,
      "drop_rate": 0.0,
      "kv_util_trad": 36,
      "kv_util_nv": 93
    },
    {
      "concurrency": 50,
      "traditional_ttft": 5.85,
      "nextview_ttft": 0.68,
      "throughput": 2685.0,
      "drop_rate": 0.0,
      "kv_util_trad": 34,
      "kv_util_nv": 95
    },
    {
      "concurrency": 80,
      "traditional_ttft": 11.4,
      "nextview_ttft": 0.89,
      "throughput": 3890.5,
      "drop_rate": 0.0,
      "kv_util_trad": 31,
      "kv_util_nv": 96
    },
    {
      "concurrency": 100,
      "traditional_ttft": 16.8,
      "nextview_ttft": 1.06,
      "throughput": 4560.2,
      "drop_rate": 0.0,
      "kv_util_trad": 29,
      "kv_util_nv": 97
    },
    {
      "concurrency": 120,
      "traditional_ttft": 22.5,
      "nextview_ttft": 1.28,
      "throughput": 4910.6,
      "drop_rate": 0.0,
      "kv_util_trad": 24,
      "kv_util_nv": 98
    }
  ],
  "ablation_benchmark": [
    {
      "id": "M1",
      "label": "M1 仅文本语义 (T)",
      "modalities": [
        "text"
      ],
      "accuracy": 78.4,
      "f1": 77.85,
      "far": 14.6
    },
    {
      "id": "M2",
      "label": "M2 文本 + 语音韵律 (T+A)",
      "modalities": [
        "text",
        "audio"
      ],
      "accuracy": 84.65,
      "f1": 84.12,
      "far": 10.25
    },
    {
      "id": "M3",
      "label": "M3 文本 + 视频帧特征 (T+V)",
      "modalities": [
        "text",
        "video"
      ],
      "accuracy": 89.2,
      "f1": 88.94,
      "far": 7.4
    },
    {
      "id": "M4",
      "label": "M4 三模态 3D-CNN (T+A+V)",
      "modalities": [
        "text",
        "audio",
        "video",
        "cnn3d"
      ],
      "accuracy": 95.32,
      "f1": 95.1,
      "far": 3.85
    },
    {
      "id": "M5",
      "label": "M5 四流完整版 + 微运动 + 抑幻觉",
      "modalities": [
        "text",
        "audio",
        "video",
        "cnn3d",
        "micro_rppg"
      ],
      "accuracy": 97.99,
      "f1": 97.86,
      "far": 2.15
    }
  ],
  "papers": [
    {
      "code": "L01",
      "venue": "ACL 2026 Main · CCF-A",
      "title": "Video-MMMU: Evaluating Knowledge Acquisition from Multidisciplinary Professional Videos",
      "module": "感知 · 理解 · 迁移三阶段岗位专业能力评估体系（已被 GPT-5 与 Gemini 3.0 选为核心基准）"
    },
    {
      "code": "L02",
      "venue": "ICCV 2025 · CCF-A",
      "title": "From Easy to Hard: The MIR Benchmark for Progressive Interleaved Multi-Image Reasoning",
      "module": "由易到难三级渐进式动态追问引擎（22,257 样本 / 138,277 交错图像，情境题表现 +18.4%）"
    },
    {
      "code": "L03",
      "venue": "VLDB 2025 · CCF-A",
      "title": "DocDB: A Database for Unstructured Document Analysis",
      "module": "多版式非结构化 PDF/Word 简历视觉分块与语义实体树秒级解析（<1.2s）"
    },
    {
      "code": "L04",
      "venue": "CVPR 2026 · CCF-A",
      "title": "Reallocating Attention Across Layers to Reduce Multimodal Hallucination",
      "module": "免训练跨层注意力重分配，抑制长面试多模态评估幻觉（准确率达 97.99%）"
    },
    {
      "code": "L05",
      "venue": "ICCV 2025 · CCF-A",
      "title": "VideoMiner: Iteratively Grounding Key Frames of Hour-Long Videos via Tree-GRPO",
      "module": "树状分组相对策略优化，精准定位长面试录像中的待核实证据关键帧时间窗"
    },
    {
      "code": "L06",
      "venue": "IEEE JSAC 2026 · QY25332",
      "title": "Advancing LLM-Based Security Automation With Customized GRPO",
      "module": "北京市自科基金启研计划资助，构筑智能面试伦理合规与推理安全护栏"
    }
  ],
  "patents": [
    {
      "code": "P01",
      "number": "202610157160.X",
      "date": "2026-05-11",
      "name": "基于跨模态一致性检测的多阶段推理优化方法及装置",
      "module": "多模态回答一致性核查"
    },
    {
      "code": "P02",
      "number": "202511221524.8",
      "date": "2025-11-13",
      "name": "视频问答模型的训练方法、视频问答方法和电子设备",
      "module": "视频模拟面试动态追问"
    },
    {
      "code": "P03",
      "number": "202511043608.7",
      "date": "2026-07-30",
      "name": "视频内容理解方法、电子设备及计算机可读存储介质",
      "module": "面试微表情与行为解析"
    }
  ],
  "pilot_cases": [
    {
      "org": "桂林银行",
      "scene": "兴星计划万人级春招秋招",
      "metric": "100 人同面 1.06s · 筛除 42% 不匹配",
      "tag": "高并发金融"
    },
    {
      "org": "中国电子广西长城",
      "scene": "政企国产化信创招聘",
      "metric": "原生客户端上架国产应用商店 · 合规审计",
      "tag": "国产信创"
    },
    {
      "org": "北京师范大学",
      "scene": "VR 元宇宙沉浸式就业实训",
      "metric": "覆盖 300+ 在校生 · 显著缓解临场焦虑",
      "tag": "高校实训"
    },
    {
      "org": "澳门城市大学",
      "scene": "粤港澳粤/普/英三语辅导",
      "metric": "应答完整度 +28% · 耗时缩短 18%",
      "tag": "多语种大湾区"
    },
    {
      "org": "南太平洋大学孔院",
      "scene": "一带一路中文+职业教育",
      "metric": "200+ 海外学子 · 职业应答完整度 +26%",
      "tag": "国际化出海"
    }
  ],
  "seed_audit_logs": [
    {
      "id": 4,
      "timestamp": "2026-12-20 15:10:41",
      "action": "SQI 质量门控",
      "detail": "候选人 cand-004 于 04:05 发生低光侧头（SQI=0.35<0.45），已自动屏蔽该帧生理权重",
      "compliance_node": "rPPG-SQI-Filter"
    },
    {
      "id": 3,
      "timestamp": "2026-12-20 14:22:09",
      "action": "伦理合规护栏",
      "detail": "候选人 cand-002 触发 2 处一致性线索，已严格锁定为人工复核参考，禁止自动淘汰",
      "compliance_node": "JSAC-Ethics-Guard"
    },
    {
      "id": 2,
      "timestamp": "2026-12-20 10:35:18",
      "action": "简历入库脱敏",
      "detail": "批量解析 128 份校招简历，自动掩码手机号 128 条、身份证 42 条、住址 96 条",
      "compliance_node": "DocDB-Privacy-Gate"
    },
    {
      "id": 1,
      "timestamp": "2026-12-20 09:12:04",
      "action": "信创环境自检",
      "detail": "中国电子广西长城国产化终端适配校验通过（KylinOS/UOS 兼容层就绪）",
      "compliance_node": "CEC-GreatWall-Node01"
    }
  ],
  "seed_interviews": [
    {
      "session_id": "demo-review-001",
      "candidate_name": "陈思远（演示存档）",
      "role": "AI 算法工程师（多模态推理方向）",
      "scenario": "简历深挖面 + 压力面",
      "language": "普通话",
      "created_at": "2026-12-19 20:30",
      "overall_score": 88.6,
      "total_fillers": 3,
      "star_coverage": {
        "S": 100,
        "T": 100,
        "A": 100,
        "R": 67
      },
      "video_mmmu": {
        "perception": 91.5,
        "comprehension": 89.0,
        "adaptation": 86.2
      },
      "avg_bpm": 77,
      "avg_sqi": 0.88,
      "turn_reviews": [
        {
          "round": 1,
          "tier": "L1",
          "timestamp": "00:42",
          "question": "请用 STAR 结构简述你在简历中主导的大模型推理加速项目，并明确你的独立职责边界。",
          "answer": "当时我们面临百人同时在线视频面试并发卡顿的背景，我独立负责 vLLM 推理网关部署和分页 KV 缓存参数调优。通过开启公共系统 Prompt 前缀零拷贝共享，最终在 100 人并发压测下把 TTFT 从 16.8 秒降到了 1.06 秒，吞吐提升 5.8 倍。",
          "score": 93.5,
          "star": {
            "S": true,
            "T": true,
            "A": true,
            "R": true
          },
          "missing_star": [],
          "filler_hits": {},
          "anxiety": 0.21,
          "c_cons": 0.94,
          "rppg_bpm": 74,
          "rppg_sqi": 0.9,
          "coaching_tip": "STAR 四要素完整且量化口径清晰，表现优异，系统自动推进至 L2 深挖。",
          "ai_rewrite": "原回答已达高分基准！可进一步补充压测硬件拓扑（如单卡/多卡显存占用率）使工程说服力再上一层。"
        },
        {
          "round": 2,
          "tier": "L2",
          "timestamp": "03:15",
          "question": "在多并发长上下文场景下，PagedAttention 的块大小 B_blk 选得过大或过小分别会带来什么工程代价？",
          "answer": "呃，块大小如果选得太大，每个序列末尾会产生比较多的内部显存碎片，然后如果选得太小，页表映射变大，GPU 访存的并行度和调度开销又会上升，我们在工程里实测 16 token 左右比较均衡。",
          "score": 87.2,
          "star": {
            "S": true,
            "T": true,
            "A": true,
            "R": false
          },
          "missing_star": [
            "R"
          ],
          "filler_hits": {
            "呃": 1,
            "然后": 1
          },
          "anxiety": 0.34,
          "c_cons": 0.91,
          "rppg_bpm": 77,
          "rppg_sqi": 0.88,
          "coaching_tip": "原理分析准确，但出现了 2 次填充词（呃/然后）且缺少不同 B_blk 实测对比数值。",
          "ai_rewrite": "【高分示范】B_blk 过大会扩大序列尾块内部碎片，过小则拉高页表查找与 kernel 访存开销。我们对比了 8/16/32 三组块大小，在平均上下文 2.4k token 场景下 B_blk=16 使显存利用率达 96.4% 且吞吐最优。"
        },
        {
          "round": 3,
          "tier": "L3",
          "timestamp": "06:28",
          "question": "假设高峰期突然涌入 120 路并发，显存告急且 TTFT 飙升，不能加卡的前提下 10 分钟内如何止损？",
          "answer": "那个，首先我会限制最大输出长度并开启前缀缓存，接着对排队请求做分级熔断，把非核心总结任务延后异步处理，优先保证实时面试主链路的首字响应在 1.5 秒以内。",
          "score": 85.1,
          "star": {
            "S": true,
            "T": true,
            "A": true,
            "R": true
          },
          "missing_star": [],
          "filler_hits": {
            "那个": 1
          },
          "anxiety": 0.48,
          "c_cons": 0.89,
          "rppg_bpm": 81,
          "rppg_sqi": 0.86,
          "coaching_tip": "高压反事实情境下抓住了分级降级与主链路保障核心，略微停顿 1 次，整体抗压表现稳健。",
          "ai_rewrite": "【高分示范】分三步在 10 分钟内止血：第一，立即启用动态批处理上限保护与 KV 量化降级；第二，将非实时的复盘报告任务剥离至异步队列，保活主链路 TTFT < 1.3s；第三，打通 Grafana 告警并回放压测复盘根因。"
        }
      ],
      "weak_drills": [
        {
          "dim": "技术原理题的量化对比（R）",
          "tip": "原理权衡类追问中尽量给出自己实测过的超参/性能对照数值，避免仅定性描述。",
          "drill_q": "请对比 FP16、FP8 与 INT4 量化在多模态推理精度与显存占用上的实测权衡。"
        },
        {
          "dim": "开场填充词控制（呃/那个）",
          "tip": "面对 L2/L3 突然追问时先停顿 1 秒构思“一二三”框架，用结构词替代口头禅。",
          "drill_q": "限时 60 秒用“结论先行 + 三点支撑”回答：如何防止大模型面试评分出现幻觉？"
        }
      ],
      "estimated_gain_note": "经 2 轮定向再练后，情境应变与结构化表达预计可再提升 +9.4 分（团队实测均值 +18.4%）。"
    }
  ]
} as const;
