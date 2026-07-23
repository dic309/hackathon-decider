import { create } from "zustand";
import type { Track, Dimension, TeamMember, Score, TabType, ScoringMode, Skill, TrackMatch, AppState } from "@/types";
import { calculateTrackMatches } from "@/utils/matchAlgorithm";

const STORAGE_KEY = "hackathon-decider-state";
const DATA_VERSION = 4; // 递增此值可强制刷新旧缓存

const defaultDimensions: Dimension[] = [
  { id: "d1", name: "技术掌控度", weight: 25, order: 0, anchorLow: "完全不懂", anchorHigh: "闭眼写" },
  { id: "d2", name: "数据可得性", weight: 25, order: 1, anchorLow: "毫无来源", anchorHigh: "现成可用" },
  { id: "d3", name: "视觉冲击力", weight: 25, order: 2, anchorLow: "毫无画面", anchorHigh: "天生丽质" },
  { id: "d4", name: "评委共情度", weight: 25, order: 3, anchorLow: "无人关心", anchorHigh: "全民痛点" },
];

const defaultTracks: Track[] = [
  { id: "t1", name: "Injective Blockchain x AI 创新赛道", description: "总奖金¥100,000 | 软件 | Injective | 融合AI与区块链，开发游戏/社交/创意应用原型", link: "", eliminated: false },
  { id: "t2", name: "Desktop Daemon 桌面常驻精灵", description: "总奖金¥30,000 | 硬件+软件 | Libernovo | 24小时待命本地AI助手，减少打断、提升专注力", link: "", eliminated: false },
  { id: "t3", name: "「见自己」先为自己 Vibe", description: "总奖金¥30,000 | 纯软件/VibeCoding | ADVENTURE-X | 为自己创造产品，AI叙事互动游戏、人生模拟器", link: "", eliminated: false },
  { id: "t4", name: "一个人=一支工程团队", description: "总奖金¥40,000 | 软件平台/Qoder | 阿里巴巴 | AI多智能体协作，前端后端测试自动化", link: "", eliminated: false },
  { id: "t5", name: "不做第一，做唯一", description: "奖金待定 | 无限制 | 未来火种教育 | 孩子用AI自学创造，倡导唯一性价值", link: "", eliminated: false },
  { id: "t6", name: "快快快 Amazon Quick", description: "一等奖¥15,000 | 软件工具 | 亚马逊云科技 | 快速构建有趣产品，聚焦敏捷开发与UX", link: "", eliminated: false },
  { id: "t7", name: "小红书 Build in Public", description: "总奖金¥10,000 | 软件平台 | 小红书科技 | 公开构建过程，AI赋能普通人，社区共创", link: "", eliminated: false },
  { id: "t8", name: "干杯！B站新纪元", description: "总奖金¥48,031 | 软件平台 | bilibili直播 | AI玩法+内容推荐，UP主与用户共创", link: "", eliminated: false },
  { id: "t9", name: "Hack the Rest 重新创造休息", description: "奖金待定 | 无限制 | 蓝盒子BLUE BOX | 探索AI时代新型休息方式与生活哲学", link: "", eliminated: false },
  { id: "t10", name: "Agents 触碰真实世界", description: "总奖金¥30,000 | 硬件+软件 | ADVENTURE-X | 赋予AI Agent身体，推动从虚拟走向实体", link: "", eliminated: false },
  { id: "t11", name: "新国货出海：AI重新表达中国文化", description: "金奖¥15,000 | 纯软件 | WOPC/超级合子 | AI将中国传统文化转化为国际市场内容", link: "", eliminated: false },
  { id: "t12", name: "教会机器人新技能", description: "总奖金¥35,000 | 软硬件结合 | ADVENTURE-X | 机器人AI感知控制，学习人类需求", link: "", eliminated: false },
  { id: "t13", name: "PICO OS 6 升维行动", description: "总奖金¥50,000 | VR/XR硬件+空间计算 | PICO | 基于PICO OS 6开发空间应用，多模态交互", link: "", eliminated: false },
  { id: "t14", name: "消息即界面：给Agent一个手机号", description: "奖金待定 | 纯软件/API | Photon | AI Agent拥有电话号码，原生接入通讯软件", link: "", eliminated: false },
  { id: "t15", name: "伴身智能的未来边界", description: "总奖金¥30,000 | 可穿戴硬件+软件 | ADVENTURE-X | 智能戒指传感器，人机交互与无障碍辅助", link: "", eliminated: false },
  { id: "t16", name: "AI Agent耳机Skill创新挑战赛", description: "一等奖¥5,000 | 智能穿戴+语音 | Viaim | 耳机端AI Skill，全天候耳边AI Agent", link: "", eliminated: false },
  { id: "t17", name: "破界者：AI重写生活脚本", description: "一等奖¥7,000 | 软硬结合 | 涂鸦智能 | AI硬件解决真实生活问题，智能家居方案", link: "", eliminated: false },
  { id: "t18", name: "Give AI a Body: Embodied AI", description: "一等奖¥5,000 | 具身智能硬件 | D-Robotics | AI从Chat走向Action，机器人/无人车应用", link: "", eliminated: false },
  { id: "t19", name: "发行二周目：AI重打游戏发行", description: "总奖金¥30,000 | 纯软件/AI | 米哈游 | AI重构游戏全球发行各环节", link: "", eliminated: false },
  { id: "t20", name: "Build the Next AI Trader", description: "总奖金¥30,000 | 纯软件 | ADVENTURE-X | 金融Agent实验场，自主协作AI决策", link: "", eliminated: false },
  { id: "t21", name: "superun.ai: Context to Code", description: "总奖金¥30,000 | 纯软件 | superun.ai | AI降低开发门槛，隐性知识转AI应用", link: "", eliminated: false },
  { id: "t22", name: "秒哒·应用美学赛道", description: "总奖金¥30,000 | 纯软件/VibeCoding | 秒哒 | 从能不能做到好不好看，重新定义应用价值", link: "", eliminated: false },
  { id: "t23", name: "无人值守的前端自进化工厂", description: "一等奖¥15,000 | 纯软件/多模态 | ADVENTURE-X | AI写代码+画图+测试，全自动化前端生产", link: "", eliminated: false },
  { id: "t24", name: "Money Whisperer: AI native理财", description: "总奖金¥30,000 | 纯软件 | ADVENTURE-X | 大模型理解财务状况，打造普通人AI理财顾问", link: "", eliminated: false },
];

const defaultMembers: TeamMember[] = [
  {
    id: "m1", name: "Alex", role: "captain", skills: [
      { id: "s1", name: "区块链/Web3", category: "tech" },
      { id: "s2", name: "Rust", category: "tech" },
      { id: "s3", name: "智能合约", category: "tech" },
      { id: "s4", name: "AI/大模型", category: "tech" },
      { id: "s5", name: "Agent", category: "tech" },
      { id: "s6", name: "产品设计", category: "product" },
    ],
  },
  {
    id: "m2", name: "Mia", role: "member", skills: [
      { id: "s7", name: "React", category: "tech" },
      { id: "s8", name: "TypeScript", category: "tech" },
      { id: "s9", name: "AI/大模型", category: "tech" },
      { id: "s10", name: "NLP", category: "tech" },
      { id: "s11", name: "UX/交互设计", category: "product" },
      { id: "s12", name: "UI设计", category: "art" },
    ],
  },
  {
    id: "m3", name: "Leo", role: "member", skills: [
      { id: "s13", name: "Python", category: "tech" },
      { id: "s14", name: "数据/量化", category: "tech" },
      { id: "s15", name: "CV/多模态", category: "tech" },
      { id: "s16", name: "视觉设计", category: "art" },
      { id: "s17", name: "插画", category: "art" },
    ],
  },
];

function loadState(): Partial<AppState> | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed._version || parsed._version < DATA_VERSION) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function saveState(state: Partial<AppState>) {
  try {
    const { addTracks, toggleEliminated, setSearchQuery, addDimension, removeDimension, updateDimensionName, updateDimensionWeight, addMember, removeMember, addSkill, removeSkill, setScore, setScoringMode, setCurrentTab, calculateMatches, exportState, importState, ...data } = state as AppState;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, _version: DATA_VERSION }));
  } catch { /* ignore */ }
}

const saved = loadState();

// 确保 members 有 skills 字段（兼容旧数据）
const loadedMembers: TeamMember[] = ((saved?.members as TeamMember[]) || defaultMembers).map((m) => ({
  ...m,
  skills: m.skills || [],
}));

let uid = Date.now();
function genId() { return String(++uid); }

export const useAppStore = create<AppState>((set, get) => ({
  tracks: (saved?.tracks as Track[]) || defaultTracks,
  dimensions: (saved?.dimensions as Dimension[]) || defaultDimensions,
  members: loadedMembers,
  scores: (saved?.scores as Score[]) || [],
  scoringMode: (saved?.scoringMode as ScoringMode) || "dictator",
  currentTab: (saved?.currentTab as TabType) || "tracks",
  searchQuery: "",
  trackMatches: [],

  addTracks: (text: string) => {
    const lines = text.split("\n").filter((l) => l.trim());
    const newTracks: Track[] = lines.map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      return {
        id: genId(),
        name: parts[0] || "未命名赛道",
        description: parts[1] || "",
        link: parts[2] || "",
        eliminated: false,
      };
    });
    set((s) => {
      const updated = { tracks: [...s.tracks, ...newTracks] };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  toggleEliminated: (id: string) => {
    set((s) => {
      const updated = {
        tracks: s.tracks.map((t) =>
          t.id === id ? { ...t, eliminated: !t.eliminated } : t
        ),
      };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  setSearchQuery: (q: string) => set({ searchQuery: q }),

  addDimension: (name: string) => {
    const newDim: Dimension = {
      id: genId(),
      name,
      weight: 0,
      order: get().dimensions.length,
      anchorLow: "极低",
      anchorHigh: "极高",
    };
    set((s) => {
      const dims = [...s.dimensions, newDim];
      const total = dims.reduce((sum, d) => sum + d.weight, 0);
      const normalized = total > 0
        ? dims.map((d) => ({ ...d, weight: (d.weight / total) * 100 }))
        : dims.map((d) => ({ ...d, weight: 100 / dims.length }));
      const updated = { dimensions: normalized };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  removeDimension: (id: string) => {
    set((s) => {
      const dims = s.dimensions.filter((d) => d.id !== id);
      const total = dims.reduce((sum, d) => sum + d.weight, 0);
      const normalized = total > 0
        ? dims.map((d) => ({ ...d, weight: (d.weight / total) * 100 }))
        : dims.map((d) => ({ ...d, weight: dims.length > 0 ? 100 / dims.length : 0 }));
      const updated = { dimensions: normalized };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  updateDimensionName: (id: string, name: string) => {
    set((s) => {
      const updated = {
        dimensions: s.dimensions.map((d) => (d.id === id ? { ...d, name } : d)),
      };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  updateDimensionWeight: (id: string, weight: number) => {
    set((s) => {
      const dims = s.dimensions.map((d) => (d.id === id ? { ...d, weight } : d));
      const total = dims.reduce((sum, d) => sum + d.weight, 0);
      const normalized = total > 0
        ? dims.map((d) => ({ ...d, weight: (d.weight / total) * 100 }))
        : dims;
      const updated = { dimensions: normalized };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  addMember: (name: string, role: "captain" | "member") => {
    set((s) => {
      const updated = { members: [...s.members, { id: genId(), name, role, skills: [] }] };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  removeMember: (id: string) => {
    set((s) => {
      const updated = {
        members: s.members.filter((m) => m.id !== id),
        scores: s.scores.filter((sc) => sc.memberId !== id),
      };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  addSkill: (memberId: string, skill: Omit<Skill, "id">) => {
    set((s) => {
      const updated = {
        members: s.members.map((m) =>
          m.id === memberId
            ? { ...m, skills: [...m.skills, { ...skill, id: genId() }] }
            : m
        ),
      };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  removeSkill: (memberId: string, skillId: string) => {
    set((s) => {
      const updated = {
        members: s.members.map((m) =>
          m.id === memberId
            ? { ...m, skills: m.skills.filter((sk) => sk.id !== skillId) }
            : m
        ),
      };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  setScore: (trackId, dimensionId, memberId, value) => {
    set((s) => {
      const existing = s.scores.find(
        (sc) => sc.trackId === trackId && sc.dimensionId === dimensionId && sc.memberId === memberId
      );
      let newScores: Score[];
      if (existing) {
        newScores = s.scores.map((sc) =>
          sc.id === existing.id ? { ...sc, value } : sc
        );
      } else {
        newScores = [...s.scores, { id: genId(), trackId, dimensionId, memberId, value }];
      }
      const updated = { scores: newScores };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  setScoringMode: (mode: ScoringMode) => {
    set((s) => {
      const updated = { scoringMode: mode };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  calculateMatches: () => {
    const { tracks, members } = get();
    const activeTracks = tracks.filter((t) => !t.eliminated);
    const matches = calculateTrackMatches(activeTracks, members);
    // 为淘汰的赛道也保留匹配数据
    const allMatches = tracks.map((t) => {
      const found = matches.find((m) => m.trackId === t.id);
      return found || { trackId: t.id, score: 0, reasons: [] };
    });
    set({ trackMatches: allMatches });
  },

  setCurrentTab: (tab: TabType) => {
    set((s) => {
      const updated = { currentTab: tab };
      saveState({ ...s, ...updated });
      return updated;
    });
  },

  exportState: () => {
    const s = get();
    const { addTracks, toggleEliminated, setSearchQuery, addDimension, removeDimension, updateDimensionName, updateDimensionWeight, addMember, removeMember, addSkill, removeSkill, setScore, setScoringMode, setCurrentTab, calculateMatches, exportState, importState, ...data } = s;
    return JSON.stringify(data, null, 2);
  },

  importState: (json: string) => {
    try {
      const data = JSON.parse(json);
      set({
        tracks: data.tracks || defaultTracks,
        dimensions: data.dimensions || defaultDimensions,
        members: (data.members || defaultMembers).map((m: TeamMember) => ({ ...m, skills: m.skills || [] })),
        scores: data.scores || [],
        scoringMode: data.scoringMode || "dictator",
        currentTab: data.currentTab || "tracks",
        trackMatches: [],
      });
      saveState(data);
    } catch { /* ignore invalid json */ }
  },
}));
