import type { Lang } from './types';

export const copy = {
  zh: {
    brand: 'NextView 职鉴',
    brandSub: '多模态智能面试与职业能力提升系统',
    nav: {
      landing: '产品门户',
      candidate: '求职者 C 端',
      enterprise: '企业 HR 端',
      mobile: '移动端五环节',
      tech: '技术底座与压测',
    },
    xinchuang: '广西长城信创适配 · 合规脱敏',
    settings: '引擎与 API 配置',
    heroBadge: 'ACL · ICCV · VLDB · CVPR · IEEE JSAC 六大顶会底座驱动',
    heroTitle1: 'NextView 职鉴',
    heroTitle2: '沉浸式智能面试与成长伙伴',
    heroDesc:
      '一套多模态智能底座贯通「求职者五步进阶实训」与「企业 HR 五步可核验初筛」。融合 50,000+ 真题知识图谱、MIR 三级渐进追问、CHROM 非接触式 rPPG 心率门控与 CatMind 360° 证据链，让求职有底气，让识人更透彻。',
    ctaCandidate: '进入求职者实训工作台',
    ctaEnterprise: '进入企业 HR 360° 复核台',
    ctaTech: '查看 vLLM 百人并发压测大屏',
  },
  en: {
    brand: 'NextView',
    brandSub: 'Immersive Multimodal Smart Interview & Career System',
    nav: {
      landing: 'Overview',
      candidate: 'Candidate Studio',
      enterprise: 'Enterprise HR',
      mobile: 'Mobile 5-Stage',
      tech: 'vLLM & Tech Lab',
    },
    xinchuang: 'CEC GreatWall Ready · PII Guard',
    settings: 'Engine & API',
    heroBadge: 'Powered by ACL · ICCV · VLDB · CVPR · IEEE JSAC Research',
    heroTitle1: 'NextView',
    heroTitle2: 'Immersive Smart Interview & Growth Partner',
    heroDesc:
      'Unified multimodal engine connecting Candidate 5-Step Mastery and Enterprise 5-Step Verifiable Screening. Featuring 50,000+ domain question graph, MIR Easy-to-Hard probing, non-contact CHROM rPPG with SQI gating, and CatMind 360° traceable evidence.',
    ctaCandidate: 'Launch Candidate Studio',
    ctaEnterprise: 'Open Enterprise HR Console',
    ctaTech: 'Explore vLLM Concurrency Lab',
  },
} satisfies Record<Lang, any>;
