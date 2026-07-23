export interface Track {
  id: string;
  name: string;
  description: string;
  link: string;
  eliminated: boolean;
}

export interface Dimension {
  id: string;
  name: string;
  weight: number;
  order: number;
  anchorLow: string;
  anchorHigh: string;
}

export type SkillCategory = "tech" | "product" | "art";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
}

export interface TeamMember {
  id: string;
  name: string;
  role: "captain" | "member";
  skills: Skill[];
}

export interface Score {
  id: string;
  trackId: string;
  dimensionId: string;
  memberId: string;
  value: number;
}

export type TabType = "tracks" | "dimensions" | "scoring" | "dashboard";
export type ScoringMode = "dictator" | "vote";

export interface TrackMatch {
  trackId: string;
  score: number; // 0-100 匹配度
  reasons: string[]; // 匹配理由
}

export interface AppState {
  tracks: Track[];
  dimensions: Dimension[];
  members: TeamMember[];
  scores: Score[];
  scoringMode: ScoringMode;
  currentTab: TabType;
  trackMatches: TrackMatch[];

  // 赛道操作
  addTracks: (text: string) => void;
  toggleEliminated: (id: string) => void;
  setSearchQuery: (q: string) => void;
  searchQuery: string;

  // 维度操作
  addDimension: (name: string) => void;
  removeDimension: (id: string) => void;
  updateDimensionName: (id: string, name: string) => void;
  updateDimensionWeight: (id: string, weight: number) => void;

  // 成员操作
  addMember: (name: string, role: "captain" | "member") => void;
  removeMember: (id: string) => void;
  addSkill: (memberId: string, skill: Omit<Skill, "id">) => void;
  removeSkill: (memberId: string, skillId: string) => void;

  // 打分操作
  setScore: (trackId: string, dimensionId: string, memberId: string, value: number) => void;
  setScoringMode: (mode: ScoringMode) => void;

  // 智能适配
  calculateMatches: () => void;

  // 导航
  setCurrentTab: (tab: TabType) => void;

  // 导入导出
  exportState: () => string;
  importState: (json: string) => void;
}
