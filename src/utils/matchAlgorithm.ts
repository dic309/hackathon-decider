import type { Track, TeamMember, TrackMatch, Skill, SkillCategory } from "@/types";

// 技能关键词映射表：技能 -> 相关赛道关键词
const SKILL_KEYWORD_MAP: Record<string, string[]> = {
  // 技术栈
  "react": ["软件", "前端", "应用", "平台", "web"],
  "vue": ["软件", "前端", "应用", "平台", "web"],
  "前端": ["软件", "前端", "应用", "平台", "界面"],
  "后端": ["软件", "后端", "平台", "服务", "api"],
  "python": ["ai", "软件", "agent", "模型", "数据"],
  "node": ["软件", "后端", "平台", "服务"],
  "typescript": ["软件", "前端", "平台", "应用"],
  "ai": ["ai", "智能", "模型", "agent", "大模型", "多模态"],
  "大模型": ["ai", "智能", "模型", "agent", "大模型", "llm", "多模态"],
  "llm": ["ai", "智能", "模型", "agent", "大模型", "llm"],
  "agent": ["agent", "智能体", "ai", "自动化"],
  "区块链": ["区块链", "blockchain", "web3", "defi", "公链"],
  "web3": ["web3", "区块链", "defi", "nft", "去中心化"],
  "solidity": ["区块链", "智能合约", "web3", "evm"],
  "智能合约": ["区块链", "合约", "web3", "evm"],
  "rust": ["区块链", "系统", "高性能", "底层"],
  "go": ["后端", "服务", "区块链", "系统"],
  "嵌入式": ["硬件", "嵌入式", "iot", "开发板", "物理"],
  "iot": ["iot", "硬件", "物联网", "智能家居", "设备"],
  "硬件": ["硬件", "穿戴", "机器人", "物理", "具身", "开发板"],
  "机器人": ["机器人", "物理", "具身", "embodied"],
  "3d": ["3d", "vr", "xr", "空间", "视觉"],
  "unity": ["游戏", "3d", "vr", "xr", "空间"],
  "unreal": ["游戏", "3d", "vr", "xr"],
  "vr": ["vr", "xr", "空间", "3d", "沉浸"],
  "ar": ["ar", "xr", "空间", "3d"],
  "游戏": ["游戏", "发行", "互动", "创意", "娱乐"],
  "移动端": ["移动", "app", "应用", "手机"],
  "flutter": ["移动", "app", "跨平台", "应用"],
  "ios": ["移动", "app", "苹果"],
  "android": ["移动", "app", "安卓"],
  "devops": ["自动化", "部署", "运维", "效率"],
  "自动化": ["自动化", "效率", "测试", "生产"],
  "测试": ["测试", "质量", "自动化"],
  "数据": ["数据", "分析", "金融", "理财", "量化"],
  "金融": ["金融", "交易", "理财", "fintech"],
  "量化": ["金融", "交易", "量化", "trader"],
  "nlp": ["nlp", "ai", "语言", "文本", "对话"],
  "cv": ["cv", "视觉", "图像", "ai", "多模态"],
  "多模态": ["多模态", "ai", "视觉", "图像", "生图"],
  "语音": ["语音", "耳机", "音频", "交互"],
  "直播": ["直播", "b站", "内容", "视频"],
  "视频": ["视频", "直播", "内容", "b站"],
  // 产品技能
  "产品设计": ["应用", "产品", "体验", "ux"],
  "ux": ["体验", "交互", "设计", "应用", "美学"],
  "交互设计": ["交互", "体验", "设计", "界面", "美学"],
  "用户研究": ["用户", "社区", "体验"],
  "增长": ["运营", "增长", "社区", "推广"],
  "运营": ["运营", "社区", "增长", "内容"],
  "社区": ["社区", "共创", "小红书", "b站"],
  "内容创作": ["内容", "创意", "b站", "小红书", "叙事"],
  // 美术技能
  "ui设计": ["ui", "界面", "设计", "美学", "视觉", "前端"],
  "视觉设计": ["视觉", "设计", "美学", "画面", "ui"],
  "插画": ["插画", "视觉", "创意", "美学", "文化"],
  "3d建模": ["3d", "vr", "xr", "空间", "游戏"],
  "动效": ["动效", "交互", "视觉", "美学", "动画"],
  "原画": ["原画", "游戏", "美术", "视觉"],
  "平面设计": ["设计", "视觉", "美学", "品牌", "文化"],
  "视频剪辑": ["视频", "内容", "直播", "创意"],
  "品牌设计": ["品牌", "设计", "文化", "出海"],
};

// 赛道类型与技能类别的匹配权重
const CATEGORY_BONUS: Record<SkillCategory, Record<string, number>> = {
  tech: {
    "纯软件": 1.2,
    "软件": 1.2,
    "平台": 1.1,
    "api": 1.2,
    "硬件": 0.5,
    "穿戴": 0.5,
    "机器人": 0.4,
    "具身": 0.4,
    "vr": 0.6,
    "xr": 0.6,
    "空间": 0.6,
  },
  product: {
    "应用": 1.2,
    "产品": 1.2,
    "社区": 1.3,
    "体验": 1.2,
    "运营": 1.2,
    "共创": 1.2,
    "内容": 1.1,
    "美学": 1.1,
    "硬件": 0.7,
    "机器人": 0.5,
  },
  art: {
    "美学": 1.4,
    "视觉": 1.3,
    "设计": 1.3,
    "创意": 1.2,
    "界面": 1.2,
    "ui": 1.3,
    "游戏": 1.1,
    "3d": 1.1,
    "文化": 1.2,
    "硬件": 0.6,
    "机器人": 0.4,
  },
};

function getRelatedKeywords(skillName: string): string[] {
  const lower = skillName.toLowerCase();
  // 精确匹配
  if (SKILL_KEYWORD_MAP[lower]) return SKILL_KEYWORD_MAP[lower];
  // 模糊匹配：技能名包含关键词，或关键词包含技能名
  const matched: string[] = [];
  for (const [key, values] of Object.entries(SKILL_KEYWORD_MAP)) {
    if (key.includes(lower) || lower.includes(key)) {
      matched.push(...values);
    }
  }
  if (matched.length > 0) return [...new Set(matched)];
  // 无匹配时，技能名本身作为关键词
  return [lower];
}

export function calculateTrackMatches(
  tracks: Track[],
  members: TeamMember[]
): TrackMatch[] {
  if (members.length === 0 || members.every((m) => m.skills.length === 0)) {
    return [];
  }

  // 收集团队所有技能及对应关键词
  const allSkills: { name: string; category: SkillCategory; keywords: string[] }[] = [];
  members.forEach((m) => {
    m.skills.forEach((s) => {
      allSkills.push({
        name: s.name,
        category: s.category,
        keywords: getRelatedKeywords(s.name),
      });
    });
  });

  if (allSkills.length === 0) return [];

  return tracks.map((track) => {
    const trackText = `${track.name} ${track.description}`.toLowerCase();
    let totalScore = 0;
    const reasons: string[] = [];
    const matchedSkillNames = new Set<string>();

    allSkills.forEach((skill) => {
      let skillScore = 0;
      let matched = false;

      // 直接匹配技能名
      if (trackText.includes(skill.name.toLowerCase())) {
        skillScore += 15;
        matched = true;
      }

      // 通过关键词映射匹配
      skill.keywords.forEach((kw) => {
        if (trackText.includes(kw.toLowerCase())) {
          skillScore += 5;
          matched = true;
        }
      });

      // 类别加成
      if (matched) {
        const bonuses = CATEGORY_BONUS[skill.category];
        let bestBonus = 1.0;
        for (const [key, bonus] of Object.entries(bonuses)) {
          if (trackText.includes(key.toLowerCase())) {
            bestBonus = Math.max(bestBonus, bonus);
          }
        }
        skillScore *= bestBonus;

        if (!matchedSkillNames.has(skill.name)) {
          matchedSkillNames.add(skill.name);
          reasons.push(skill.name);
        }
      }

      totalScore += skillScore;
    });

    // 归一化到0-100，基于匹配到的技能数量
    const maxPossibleScore = allSkills.length * 25;
    const normalizedScore = Math.min(100, Math.round((totalScore / maxPossibleScore) * 100));

    return {
      trackId: track.id,
      score: normalizedScore,
      reasons: reasons.slice(0, 5), // 最多5个理由
    };
  }).sort((a, b) => b.score - a.score);
}
