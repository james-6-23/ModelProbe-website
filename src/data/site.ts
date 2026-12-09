export type Locale = 'zh' | 'en';

export const GITHUB_REPO = 'https://github.com/james-6-23/ModelProbe';
export const WEBSITE_REPO = 'https://github.com/james-6-23/ModelProbe-website';
export const LATEST_VERSION = '0.1.1';
export const RELEASE_TAG = `v${LATEST_VERSION}`;
export const RELEASE_BASE = `${GITHUB_REPO}/releases/download/${RELEASE_TAG}`;
export const RELEASES_PAGE = `${GITHUB_REPO}/releases`;

export interface SimModelRow {
  id: string;
  provider: string;
  status: 'passed' | 'mismatch' | 'failed' | 'rate_limited';
  returnedModel: string;
  ttftMs: number;
  tps: number;
  capabilities: {
    label: string;
    state: 'verified' | 'inferred' | 'failed';
  }[];
  replyZh: string;
  replyEn: string;
  noteZh?: string;
  noteEn?: string;
}

export interface SimScenario {
  id: string;
  tabZh: string;
  tabEn: string;
  badgeZh: string;
  badgeEn: string;
  rawPaste: string;
  parsedHost: string;
  keyMask: string;
  keyCount: number;
  protocol: string;
  balanceZh: string;
  balanceEn: string;
  tierBadge?: string;
  protocols: {
    name: string;
    state: 'verified' | 'partial' | 'unsupported';
  }[];
  models: SimModelRow[];
}

export const SIM_SCENARIOS: SimScenario[] = [
  {
    id: 'counterfeit',
    tabZh: '中转站打假实测',
    tabEn: 'Counterfeit Relay Audit',
    badgeZh: '揪出假模型',
    badgeEn: 'Mismatch Caught',
    rawPaste: `【特惠满血 Claude / GPT 渠道】
接口地址：https://api.super-relay-ai.example/v1
密钥1：sk-rel-98f3a2c1d4e5
f6a7b8c9d0e1f2a3b4c5（群聊折行自动缝合）
密钥2：sk-rel-44b1c8e2a901d772f109e8c2
支持模型：claude-opus-5-5, gpt-6.2-astra, deepseek-v4-pro, gemini-4-neon`,
    parsedHost: 'api.super-relay-ai.example',
    keyMask: 'sk-rel-98f3••••••b4c5',
    keyCount: 2,
    protocol: 'OpenAI Chat + Anthropic',
    balanceZh: '剩余 $42.80 · 零消耗拉取 14 个模型',
    balanceEn: '$42.80 Left · 14 models discovered (0 tokens)',
    protocols: [
      { name: 'OpenAI Chat', state: 'verified' },
      { name: 'Responses', state: 'unsupported' },
      { name: 'Messages', state: 'verified' },
      { name: 'Gemini', state: 'unsupported' },
    ],
    models: [
      {
        id: 'claude-opus-5-5',
        provider: 'Anthropic',
        status: 'mismatch',
        returnedModel: 'claude-haiku-5-5',
        ttftMs: 218,
        tps: 164.2,
        capabilities: [
          { label: 'Vision', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'Reasoning', state: 'failed' },
        ],
        replyZh: '我是 Claude Haiku 5.5，由 Anthropic 训练的极速轻量模型。',
        replyEn: 'I am Claude Haiku 5.5, a fast and compact assistant trained by Anthropic.',
        noteZh: '假模型告警：请求 Opus 5.5，响应报文与身份指纹均为 Haiku 5.5',
        noteEn: 'Counterfeit Alert: Requested Opus 5.5, wire model & identity revealed Haiku 5.5',
      },
      {
        id: 'gpt-6.2-astra',
        provider: 'OpenAI',
        status: 'passed',
        returnedModel: 'gpt-6.2-astra-2026-11-17',
        ttftMs: 318,
        tps: 96.4,
        capabilities: [
          { label: 'Vision', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是 OpenAI 研发的 GPT-6.2 Astra 模型，很高兴为你服务。',
        replyEn: 'I am GPT-6.2 Astra, an AI model developed by OpenAI.',
      },
      {
        id: 'deepseek-v4-pro',
        provider: 'DeepSeek',
        status: 'passed',
        returnedModel: 'deepseek-v4-pro',
        ttftMs: 445,
        tps: 78.6,
        capabilities: [
          { label: 'Reasoning', state: 'verified' },
          { label: 'Tools', state: 'verified' },
        ],
        replyZh: '<think>用户询问模型身份，简短如实作答…</think> 我是由深度求索（DeepSeek）开发的旗舰推理模型 DeepSeek-V4 Pro。',
        replyEn: '<think>Answering identity check concisely...</think> I am DeepSeek-V4 Pro, developed by DeepSeek.',
        noteZh: '曾触发 429，引擎已按 Retry-After: 1s 自动降并发重试通过',
        noteEn: 'Hit 429 once; engine honored Retry-After: 1s & auto-throttled cleanly',
      },
      {
        id: 'gemini-4-neon',
        provider: 'Google',
        status: 'failed',
        returnedModel: '—',
        ttftMs: 0,
        tps: 0,
        capabilities: [
          { label: 'Vision', state: 'inferred' },
        ],
        replyZh: 'HTTP 503 · upstream_error: 当前渠道无可用上游节点',
        replyEn: 'HTTP 503 · upstream_error: No available upstream channel for model',
      },
    ],
  },
  {
    id: 'official',
    tabZh: '官方直连与 Tier 探测',
    tabEn: 'Official API & Tier Probe',
    badgeZh: 'Tier 4 满速',
    badgeEn: 'Tier 4 Verified',
    rawPaste: `OPENAI_API_KEY="sk-proj-T4x9Lm2Qv8Kp1Zr7Wn5Jc3Hb6Yd0Fg8Sa"
OPENAI_BASE_URL="https://api.openai.com/v1"`,
    parsedHost: 'api.openai.com',
    keyMask: 'sk-proj-T4x9••••••g8Sa',
    keyCount: 1,
    protocol: 'OpenAI Responses + Chat',
    balanceZh: '官方账单制 · 零消耗枚举 68 个模型',
    balanceEn: 'Postpaid Billing · 68 models discovered (0 tokens)',
    tierBadge: 'Tier 4 · 10,000 RPM · 2,000,000 TPM',
    protocols: [
      { name: 'OpenAI Chat', state: 'verified' },
      { name: 'Responses', state: 'verified' },
      { name: 'Messages', state: 'unsupported' },
      { name: 'Gemini', state: 'unsupported' },
    ],
    models: [
      {
        id: 'gpt-6.2-astra',
        provider: 'OpenAI',
        status: 'passed',
        returnedModel: 'gpt-6.2-astra-2026-11-17',
        ttftMs: 248,
        tps: 118.4,
        capabilities: [
          { label: 'Vision', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'Reasoning', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是 GPT-6.2 Astra，由 OpenAI 训练的新一代旗舰推理与多模态模型。',
        replyEn: 'I am GPT-6.2 Astra, a frontier multimodal reasoning model trained by OpenAI.',
        noteZh: 'x-ratelimit-limit-requests: 10000 · 4 项主动微探针全部实测通过',
        noteEn: 'x-ratelimit-limit-requests: 10000 · All 4 active micro-probes verified',
      },
      {
        id: 'gpt-6.2-sol',
        provider: 'OpenAI',
        status: 'passed',
        returnedModel: 'gpt-6.2-sol-2026-11-17',
        ttftMs: 192,
        tps: 174.2,
        capabilities: [
          { label: 'Reasoning', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是 OpenAI GPT-6.2 Sol 高速推理与编码模型。',
        replyEn: 'I am OpenAI GPT-6.2 Sol, optimized for low-latency coding and STEM reasoning.',
      },
      {
        id: 'gpt-6.1-terra',
        provider: 'OpenAI',
        status: 'passed',
        returnedModel: 'gpt-6.1-terra-2026-10-08',
        ttftMs: 164,
        tps: 198.5,
        capabilities: [
          { label: 'Vision', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是 OpenAI 开发的 GPT-6.1 Terra 轻量高速模型。',
        replyEn: 'I am GPT-6.1 Terra, a fast lightweight model developed by OpenAI.',
      },
    ],
  },
  {
    id: 'local',
    tabZh: '本机 Ollama / vLLM 直连',
    tabEn: 'Local Ollama / vLLM',
    badgeZh: '无鉴权 · 绕过代理',
    badgeEn: 'Zero-Auth · LAN Direct',
    rawPaste: `curl http://127.0.0.1:11434/v1/chat/completions -d '{"model":"qwen4-35b-a3b"}'`,
    parsedHost: '127.0.0.1:11434',
    keyMask: 'Auth::None (Local)',
    keyCount: 0,
    protocol: 'OpenAI Chat (Local)',
    balanceZh: '本机算力 · 自动绕过系统代理直连',
    balanceEn: 'Local Compute · Auto proxy-bypass enabled',
    tierBadge: 'Apple M4 Max · Metal',
    protocols: [
      { name: 'OpenAI Chat', state: 'verified' },
      { name: 'Responses', state: 'unsupported' },
      { name: 'Messages', state: 'partial' },
      { name: 'Gemini', state: 'unsupported' },
    ],
    models: [
      {
        id: 'qwen4-35b-a3b',
        provider: 'Alibaba',
        status: 'passed',
        returnedModel: 'qwen4-35b-a3b',
        ttftMs: 52,
        tps: 74.8,
        capabilities: [
          { label: 'Reasoning', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是通义千问 Qwen4-35B-A3B MoE 模型，当前运行在你的本机推理引擎上。',
        replyEn: 'I am Qwen4-35B-A3B by Alibaba Cloud, running locally on your machine.',
      },
      {
        id: 'deepseek-v4-flash',
        provider: 'DeepSeek',
        status: 'passed',
        returnedModel: 'deepseek-v4-flash',
        ttftMs: 44,
        tps: 89.2,
        capabilities: [
          { label: 'Vision', state: 'verified' },
          { label: 'Tools', state: 'verified' },
          { label: 'JSON', state: 'verified' },
        ],
        replyZh: '我是 DeepSeek-V4 Flash，当前通过本地 vLLM 引擎提供零延迟推理。',
        replyEn: 'I am DeepSeek-V4 Flash, running locally via vLLM at zero external cost.',
      },
    ],
  },
];

export interface PlatformRelease {
  id: 'macos' | 'windows' | 'linux';
  name: string;
  subtitleZh: string;
  subtitleEn: string;
  primaryLabelZh: string;
  primaryLabelEn: string;
  primaryUrl: string;
  primaryFile: string;
  assets: {
    label: string;
    arch: string;
    file: string;
    url: string;
  }[];
}

export const PLATFORM_RELEASES: PlatformRelease[] = [
  {
    id: 'macos',
    name: 'macOS',
    subtitleZh: 'macOS 13.0+ · Apple Silicon & Intel 原生通用包',
    subtitleEn: 'macOS 13.0+ · Universal Binary (Apple Silicon & Intel)',
    primaryLabelZh: '下载 macOS 通用安装包 (.dmg)',
    primaryLabelEn: 'Download macOS Universal (.dmg)',
    primaryFile: `ModelProbe-${LATEST_VERSION}-macos-universal.dmg`,
    primaryUrl: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-macos-universal.dmg`,
    assets: [
      {
        label: 'DMG Installer',
        arch: 'Universal (arm64 + x64)',
        file: `ModelProbe-${LATEST_VERSION}-macos-universal.dmg`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-macos-universal.dmg`,
      },
      {
        label: 'App Bundle (.app.tar.gz)',
        arch: 'Universal',
        file: `ModelProbe-${LATEST_VERSION}-macos-universal.app.tar.gz`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-macos-universal.app.tar.gz`,
      },
      {
        label: 'Headless CLI Binary',
        arch: 'Universal',
        file: `modelprobe-cli-${LATEST_VERSION}-macos-universal.tar.gz`,
        url: `${RELEASE_BASE}/modelprobe-cli-${LATEST_VERSION}-macos-universal.tar.gz`,
      },
    ],
  },
  {
    id: 'windows',
    name: 'Windows',
    subtitleZh: 'Windows 10 / 11 · 原生 x64 & ARM64 + SLSA 构建溯源',
    subtitleEn: 'Windows 10 / 11 · Native x64 & ARM64 with SLSA Provenance',
    primaryLabelZh: '下载 Windows 安装包 (x64 .exe)',
    primaryLabelEn: 'Download Windows Setup (x64 .exe)',
    primaryFile: `ModelProbe-${LATEST_VERSION}-windows-x64-setup.exe`,
    primaryUrl: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-x64-setup.exe`,
    assets: [
      {
        label: 'NSIS Setup (.exe)',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-windows-x64-setup.exe`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-x64-setup.exe`,
      },
      {
        label: 'MSI Enterprise',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-windows-x64.msi`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-x64.msi`,
      },
      {
        label: 'Portable (.zip)',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-windows-x64-portable.zip`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-x64-portable.zip`,
      },
      {
        label: 'NSIS Setup (.exe)',
        arch: 'ARM64',
        file: `ModelProbe-${LATEST_VERSION}-windows-arm64-setup.exe`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-arm64-setup.exe`,
      },
      {
        label: 'Portable (.zip)',
        arch: 'ARM64',
        file: `ModelProbe-${LATEST_VERSION}-windows-arm64-portable.zip`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-windows-arm64-portable.zip`,
      },
    ],
  },
  {
    id: 'linux',
    name: 'Linux',
    subtitleZh: 'Ubuntu 24.04+ / Debian / Fedora · 原生 x64 & ARM64 零交叉编译',
    subtitleEn: 'Ubuntu 24.04+ / Debian / Fedora · Native x64 & ARM64',
    primaryLabelZh: '下载 Linux 免安装包 (x64 .AppImage)',
    primaryLabelEn: 'Download Linux AppImage (x64)',
    primaryFile: `ModelProbe-${LATEST_VERSION}-linux-x64.AppImage`,
    primaryUrl: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-linux-x64.AppImage`,
    assets: [
      {
        label: 'AppImage',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-linux-x64.AppImage`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-linux-x64.AppImage`,
      },
      {
        label: 'Debian / Ubuntu (.deb)',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-linux-x64.deb`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-linux-x64.deb`,
      },
      {
        label: 'Fedora / RHEL (.rpm)',
        arch: 'x64',
        file: `ModelProbe-${LATEST_VERSION}-linux-x64.rpm`,
        url: `${RELEASE_BASE}/ModelProbe-${LATEST_VERSION}-linux-x64.rpm`,
      },
      {
        label: 'Headless CLI Binary',
        arch: 'x64',
        file: `modelprobe-cli-${LATEST_VERSION}-linux-x64.tar.gz`,
        url: `${RELEASE_BASE}/modelprobe-cli-${LATEST_VERSION}-linux-x64.tar.gz`,
      },
      {
        label: 'AppImage / .deb / CLI',
        arch: 'ARM64',
        file: `ModelProbe-${LATEST_VERSION}-linux-arm64.AppImage`,
        url: RELEASES_PAGE,
      },
    ],
  },
];

export const UI_COPY = {
  zh: {
    metaTitle: 'ModelProbe — AI 接口、模型与密钥验真工作台 | 开源 Rust + Tauri 2',
    metaDesc:
      '5 秒粘贴即测。支持 OpenAI Chat / Responses / Anthropic / Gemini 四协议零 Token 发现、假模型照妖镜、9 维主动能力微探针、批量密钥池清洗与无头 CLI。明文 Key 永不离开 Rust 沙箱。',
    nav: {
      workbench: '交互实测',
      pipeline: '探测原理',
      features: '工程矩阵',
      cli: '无头 CLI',
      download: '下载安装',
      langSwitch: 'EN',
      langHref: '/en/',
      starGithub: 'GitHub 源码',
    },
    hero: {
      releasePill: `v${LATEST_VERSION} 现已开源 · macOS / Windows / Linux + Rust CLI`,
      titleLine1: '一眼看穿任意 AI 接口',
      titleLine2: '真假模型与真实能力',
      subtitle:
        '把群聊消息、.env 或 cURL 直接粘进来。几秒内零 Token 识别四类主流协议、测量首字延迟与吞吐、实测视觉/工具/推理微探针，让「挂 Opus 卖 Haiku」无所遁形。',
      primaryCta: '免费下载桌面端',
      secondaryCta: '查看 GitHub 仓库',
      metrics: [
        { value: '4 协议', label: '零 Token 自动探测' },
        { value: '9 维度', label: '主动能力微探针' },
        { value: '0 泄露', label: '明文 Key 锁死 Rust 侧' },
        { value: '< 5 秒', label: '粘贴即出完整验真报告' },
      ],
    },
    simulator: {
      eyebrow: 'LIVE INTERACTIVE WORKBENCH',
      heading: '在网页里直接体验 Endpoint Lab',
      desc: '点击下方真实测试场景或任意模型行，实时观测协议雷达、TTFT/TPS 遥测流与假模型报文透视。',
      reprobeBtn: '重新发起并发探测',
      clipboardBanner: 'Rust 剪贴板嗅探器已提取',
      rawInputTitle: '原始粘贴片段（折行自动缝合）',
      inspectorTitle: '报文与身份指纹显微镜',
      inspectorHint: '点击左侧任意模型查看请求 / 返回模型对比',
      requestedLabel: '请求模型 (Requested)',
      returnedLabel: '实际返回 (Wire Returned)',
      probeReplyLabel: 'Identity 探针实测回复',
    },
    pipeline: {
      eyebrow: 'ANATOMY OF A 5-SECOND PROBE',
      heading: '从杂乱剪贴板到可信验真存证，只需四步',
      desc: '每一次粘贴都在本机 Rust 引擎内完成语义拆解、零计费握手、自适应限流测活与报文级存证。',
      steps: [
        {
          time: '00.05s',
          tag: 'STAGE 01 · RUST PARSER',
          title: '零摩擦智能粘贴与折行密钥缝合',
          desc: '直接粘贴微信/Telegram 转发片段、cURL、.env 或 Cherry Studio 的 # 原始路径。剪贴板仅在 Rust 内存解析，自动拼接被聊天框截断的 API Key，前端仅接收脱敏掩码摘要。',
          code: `Input:  "接口 https://api.relay.io/v1\\nsk-98f3a2...\\nb4c5 (折行)"
Output: EndpointAuth::Ephemeral { host: "api.relay.io", keys: 2 }`,
        },
        {
          time: '00.24s',
          tag: 'STAGE 02 · ZERO-TOKEN RADAR',
          title: '四协议零 Token 发现与余额/Tier 嗅探',
          desc: '并行探测 OpenAI Chat、OpenAI Responses、Anthropic Messages 与 Google Gemini Native。拉取 /models 目录、查询只读余额、推断 RateLimit Tier 等级，全程不消耗生成 Token。',
          code: `[✓] openaiChat (/v1/models)       -> 42 models · 0 tok
[✓] anthropicMessages (/v1/...)   -> Tier 4 (10,000 RPM)
[·] models.dev ETag catalog sync  -> Context & Reference Pricing`,
        },
        {
          time: '01.40s',
          tag: 'STAGE 03 · ADAPTIVE CONCURRENCY',
          title: '有界并发测活与 9 维主动微探针',
          desc: '1..=8 自适应并发调度，遇到 HTTP 429 自动读取 Retry-After 降速退避。同步采集流式首字延迟 (TTFT) 与吞吐 (TPS)，并发送最小开销微探针实测 Vision、Tools、Reasoning 与 JSON Schema。',
          code: `Concurrency: 4 -> 429 Retry-After(1s) -> Auto-throttle(2)
Micro-Probes: [Vision ✓] [Tools ✓] [Reasoning ✓] [JSON ✓]`,
        },
        {
          time: '02.80s',
          tag: 'STAGE 04 · COUNTERFEIT VERDICT',
          title: '假模型照妖镜、SQLite 存证与一键报告',
          desc: '交叉比对响应体 returnedModel、身份探针语义回答与复读熵异常；结果自动落盘 0600 权限本地 SQLite，支持 A/B 历史漂移对比及一键导出 Telegram / Markdown 脱敏报告。',
          code: `ALERT: requested="claude-opus-5-5" != returned="claude-haiku-5-5"
Saved: ~/Library/.../modelprobe.sqlite (chmod 0600)`,
        },
      ],
    },
    bento: {
      eyebrow: 'PRECISION ENGINEERING MATRIX',
      heading: '为重度 AI 开发者打磨的每一处细节',
      desc: '从 Keypool 独立淬炼，只把「接口验真」这一件事做到极致。',
    },
    cli: {
      eyebrow: 'HEADLESS RUST CLI & CI GATE',
      heading: '同一颗 Rust 引擎，无缝接入脚本与 CI/CD',
      desc: '桌面端与命令行共享 modelprobe-core。一行命令巡检渠道健康度，加上 --strict 让任何偷换模型的上游在流水线中立即返回退出码 1。',
      copyBtn: '复制命令',
      copiedBtn: '已复制',
    },
    download: {
      eyebrow: 'NATIVE CROSS-PLATFORM RELEASES',
      heading: '全平台原生编译，开箱即用',
      desc: 'GitHub Actions 原生宿主机矩阵构建（零交叉编译），附带 SHA256SUMS 校验、Windows SLSA 构建溯源与应用内签名热更新。',
      recommended: '已匹配你的当前系统',
      allReleases: '查看 GitHub Releases 全部产物与 SHA256SUMS',
      buildFromSourceTitle: '或者从源码编译构建',
    },
    footer: {
      tagline: '开源跨平台 AI 接口、模型与密钥验真工作台。从 Keypool 淬炼而生，明文密钥永不离开本机 Rust 引擎。',
      license: 'MIT 开源协议',
      builtWith: '基于 Rust · Tauri 2 · React · Astro 构建',
    },
  },
  en: {
    metaTitle: 'ModelProbe — AI Endpoint, Model & Key Verification Workbench | Rust + Tauri 2',
    metaDesc:
      'Paste and verify any AI API in 5 seconds. 4-protocol zero-token discovery, counterfeit model detection, 9 active capability micro-probes, batch key pool matrix, and headless Rust CLI.',
    nav: {
      workbench: 'Live Lab',
      pipeline: 'How It Works',
      features: 'Engineering',
      cli: 'Headless CLI',
      download: 'Download',
      langSwitch: '中文',
      langHref: '/',
      starGithub: 'GitHub',
    },
    hero: {
      releasePill: `v${LATEST_VERSION} Open Source · macOS / Windows / Linux + Rust CLI`,
      titleLine1: 'Expose Every AI Endpoint’s',
      titleLine2: 'True Models & Capabilities',
      subtitle:
        'Paste messy chat snippets, .env files, or cURL commands. Discover 4 protocols at zero token cost, benchmark streaming TTFT & TPS, verify Vision/Tools/Reasoning micro-probes, and catch disguised counterfeit models red-handed.',
      primaryCta: 'Download Desktop App',
      secondaryCta: 'View on GitHub',
      metrics: [
        { value: '4 Protocols', label: 'Zero-Token Discovery' },
        { value: '9 Probes', label: 'Active Capability Checks' },
        { value: '0 Leaks', label: 'Keys Stay Inside Rust' },
        { value: '< 5 Sec', label: 'Paste to Audit Report' },
      ],
    },
    simulator: {
      eyebrow: 'LIVE INTERACTIVE WORKBENCH',
      heading: 'Test-Drive Endpoint Lab Right in Your Browser',
      desc: 'Switch between real-world audit scenarios or click any model row to inspect protocol radar, live TTFT/TPS telemetry, and counterfeit wire diffs.',
      reprobeBtn: 'Re-run Concurrent Probe',
      clipboardBanner: 'Rust Clipboard Sniffer Extracted',
      rawInputTitle: 'Raw Pasted Snippet (Line-Wrap Stitched)',
      inspectorTitle: 'Wire & Identity Fingerprint Inspector',
      inspectorHint: 'Click any model row on the left to inspect requested vs returned wire payload',
      requestedLabel: 'Requested Model',
      returnedLabel: 'Wire Returned Model',
      probeReplyLabel: 'Identity Probe Live Reply',
    },
    pipeline: {
      eyebrow: 'ANATOMY OF A 5-SECOND PROBE',
      heading: 'From Messy Clipboard to Cryptographic-Grade Audit in Four Stages',
      desc: 'Every paste runs entirely inside the local Rust engine: semantic extraction, zero-cost handshake, adaptive rate-limit probing, and local SQLite archival.',
      steps: [
        {
          time: '00.05s',
          tag: 'STAGE 01 · RUST PARSER',
          title: 'Zero-Friction Smart Paste & Wrapped-Key Stitching',
          desc: 'Paste Telegram/Slack messages, cURL commands, .env files, or raw #-suffixed URLs. Clipboard sniffing executes strictly in Rust memory; the WebView only receives masked summaries.',
          code: `Input:  "Relay https://api.relay.io/v1\\nsk-98f3a2...\\nb4c5 (wrapped)"
Output: EndpointAuth::Ephemeral { host: "api.relay.io", keys: 2 }`,
        },
        {
          time: '00.24s',
          tag: 'STAGE 02 · ZERO-TOKEN RADAR',
          title: '4-Protocol Zero-Token Discovery & Tier Detection',
          desc: 'Probes OpenAI Chat, OpenAI Responses, Anthropic Messages, and Google Gemini Native in parallel. Fetches /models, read-only quota balance, and RateLimit Tier headers without spending generation tokens.',
          code: `[✓] openaiChat (/v1/models)       -> 42 models · 0 tok
[✓] anthropicMessages (/v1/...)   -> Tier 4 (10,000 RPM)
[·] models.dev ETag catalog sync  -> Context & Reference Pricing`,
        },
        {
          time: '01.40s',
          tag: 'STAGE 03 · ADAPTIVE CONCURRENCY',
          title: 'Bounded Concurrency & 9 Active Micro-Probes',
          desc: '1..=8 bounded worker pool automatically backs off on HTTP 429 honoring Retry-After. Measures streaming TTFT & TPS while firing minimal micro-probes for Vision, Tools, Reasoning, and Structured JSON.',
          code: `Concurrency: 4 -> 429 Retry-After(1s) -> Auto-throttle(2)
Micro-Probes: [Vision ✓] [Tools ✓] [Reasoning ✓] [JSON ✓]`,
        },
        {
          time: '02.80s',
          tag: 'STAGE 04 · COUNTERFEIT VERDICT',
          title: 'Counterfeit Detection, SQLite History & 1-Click Report',
          desc: 'Cross-verifies wire returnedModel, behavioral identity replies, and repetition anomalies. Persists full request/header history to 0600 SQLite with A/B drift comparison and masked Markdown/Telegram export.',
          code: `ALERT: requested="claude-opus-5-5" != returned="claude-haiku-5-5"
Saved: ~/Library/.../modelprobe.sqlite (chmod 0600)`,
        },
      ],
    },
    bento: {
      eyebrow: 'PRECISION ENGINEERING MATRIX',
      heading: 'Obsessively Crafted for Heavy AI Builders',
      desc: 'Distilled from Keypool with a single uncompromising mission: verifiable endpoint truth.',
    },
    cli: {
      eyebrow: 'HEADLESS RUST CLI & CI GATE',
      heading: 'Same Rust Core, Built for Scripts & CI/CD Pipelines',
      desc: 'Desktop and CLI share modelprobe-core. Audit upstream providers on a cron schedule, and pass --strict to fail builds with exit code 1 the moment a model silently downgrades.',
      copyBtn: 'Copy Command',
      copiedBtn: 'Copied',
    },
    download: {
      eyebrow: 'NATIVE CROSS-PLATFORM RELEASES',
      heading: 'Native Binaries for Every Desktop & Server',
      desc: 'Built on native GitHub Actions runners (zero cross-compile) with SHA256SUMS, Windows SLSA build provenance, and signed in-app auto-updates.',
      recommended: 'Recommended for your OS',
      allReleases: 'View All Assets & SHA256SUMS on GitHub Releases',
      buildFromSourceTitle: 'Or Build Directly from Source',
    },
    footer: {
      tagline: 'Open-source cross-platform AI endpoint, model & key verification workbench. Plaintext keys never leave the local Rust engine.',
      license: 'MIT License',
      builtWith: 'Built with Rust · Tauri 2 · React · Astro',
    },
  },
} as const;
