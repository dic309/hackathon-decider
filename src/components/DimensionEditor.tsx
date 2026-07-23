import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Plus, X, Zap, Code2, Palette, Lightbulb } from "lucide-react";
import type { SkillCategory } from "@/types";

const SKILL_PRESETS: Record<SkillCategory, string[]> = {
  tech: ["React", "Vue", "TypeScript", "Python", "Node", "Go", "Rust", "AI/大模型", "Agent", "区块链/Web3", "嵌入式", "3D/Unity", "VR/AR", "游戏开发", "移动端", "自动化/DevOps", "数据/量化", "NLP", "CV/多模态"],
  product: ["产品设计", "UX/交互设计", "用户研究", "增长运营", "社区运营", "内容创作"],
  art: ["UI设计", "视觉设计", "插画", "3D建模", "动效/动画", "原画", "品牌设计", "视频剪辑"],
};

const CATEGORY_CONFIG: Record<SkillCategory, { label: string; icon: React.ReactNode; color: string; bgColor: string; borderColor: string }> = {
  tech: { label: "技术", icon: <Code2 className="w-3 h-3" />, color: "text-emerald-400", bgColor: "bg-emerald-500/10", borderColor: "border-emerald-500/20" },
  product: { label: "产品", icon: <Lightbulb className="w-3 h-3" />, color: "text-amber-400", bgColor: "bg-amber-500/10", borderColor: "border-amber-500/20" },
  art: { label: "美术", icon: <Palette className="w-3 h-3" />, color: "text-violet-400", bgColor: "bg-violet-500/10", borderColor: "border-violet-500/20" },
};

export default function DimensionEditor() {
  const {
    dimensions,
    addDimension,
    removeDimension,
    updateDimensionName,
    updateDimensionWeight,
    members,
    addMember,
    removeMember,
    addSkill,
    removeSkill,
    calculateMatches,
    trackMatches,
  } = useAppStore();

  const [newDimName, setNewDimName] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState("");
  const [showPresets, setShowPresets] = useState<SkillCategory | null>(null);

  const handleAddDim = () => {
    if (newDimName.trim()) {
      addDimension(newDimName.trim());
      setNewDimName("");
    }
  };

  const handleAddMember = () => {
    if (newMemberName.trim()) {
      const role = members.length === 0 ? "captain" : "member";
      addMember(newMemberName.trim(), role);
      setNewMemberName("");
    }
  };

  const handleAddSkill = (memberId: string, name: string, category: SkillCategory) => {
    if (name.trim()) {
      addSkill(memberId, { name: name.trim(), category });
      setSkillInput("");
    }
  };

  const handleSmartMatch = () => {
    calculateMatches();
  };

  const hasAnySkills = members.some((m) => m.skills.length > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* 维度编辑区 */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono text-cyber-muted uppercase tracking-wider flex items-center gap-2">
          评估维度 <span className="text-cyber-cyan">{dimensions.length}</span>
        </h3>

        <div className="space-y-2.5">
          {dimensions.map((dim) => (
            <div key={dim.id} className="bg-cyber-card/40 border border-cyber-border/40 rounded-lg px-4 py-3 space-y-2.5 hover:border-cyber-cyan/20 transition-colors">
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={dim.name}
                  onChange={(e) => updateDimensionName(dim.id, e.target.value)}
                  className="flex-1 bg-transparent text-sm text-gray-200 font-mono focus:outline-none border-b border-transparent focus:border-cyber-cyan/40 transition-colors"
                />
                <span className="text-[11px] font-mono text-cyber-cyan/70 min-w-[40px] text-right">
                  {dim.weight.toFixed(0)}%
                </span>
                <button
                  onClick={() => removeDimension(dim.id)}
                  className="p-0.5 text-cyber-muted/30 hover:text-cyber-magenta transition-colors"
                  title="删除维度"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <div className="pl-6 pr-10 flex items-center gap-3">
                <span className="text-[9px] font-mono text-cyber-muted/40">{dim.anchorLow}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={dim.weight}
                  onChange={(e) => updateDimensionWeight(dim.id, Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-[9px] font-mono text-cyber-muted/40">{dim.anchorHigh}</span>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newDimName}
              onChange={(e) => setNewDimName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddDim()}
              placeholder="新维度名称..."
              className="flex-1 bg-transparent text-sm text-gray-200 placeholder-cyber-muted/30 focus:outline-none border-b border-cyber-border/40 focus:border-cyber-cyan/40 font-mono py-1 transition-colors"
            />
            <button
              onClick={handleAddDim}
              disabled={!newDimName.trim()}
              className="btn-neon flex items-center gap-1 px-3 py-1.5 bg-cyber-cyan/8 border border-cyber-cyan/25 rounded text-[11px] text-cyber-cyan/70 font-mono disabled:opacity-20 hover:text-cyber-cyan"
            >
              <Plus className="w-3 h-3" />
              添加
            </button>
          </div>
        </div>

        <div className="text-[10px] font-mono text-cyber-muted/30 text-center">
          权重总和 {dimensions.reduce((s, d) => s + d.weight, 0).toFixed(0)}% → 自动归一化 100%
        </div>
      </div>

      {/* 团队成员区 */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono text-cyber-muted uppercase tracking-wider flex items-center gap-2">
          团队成员 <span className="text-cyber-magenta">{members.length}</span>
        </h3>

        <div className="space-y-2.5">
          {members.map((member) => (
            <div
              key={member.id}
              className={`bg-cyber-card/40 border rounded-lg overflow-hidden transition-colors ${
                expandedMember === member.id ? "border-cyber-magenta/30" : "border-cyber-border/40"
              }`}
            >
              {/* 成员头部 */}
              <div
                className="flex items-center justify-between px-4 py-2.5 cursor-pointer hover:bg-cyber-card/30"
                onClick={() => setExpandedMember(expandedMember === member.id ? null : member.id)}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      member.role === "captain"
                        ? "bg-cyber-cyan/10 text-cyber-cyan/70"
                        : "bg-cyber-magenta/10 text-cyber-magenta/70"
                    }`}
                  >
                    {member.role === "captain" ? "队长" : "队员"}
                  </span>
                  <span className="text-sm text-gray-200 font-mono">{member.name}</span>
                  <span className="text-[10px] font-mono text-cyber-muted/30">
                    {member.skills.length}技能
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeMember(member.id); }}
                  className="p-0.5 text-cyber-muted/30 hover:text-cyber-magenta transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              {/* 技能展开区 */}
              {expandedMember === member.id && (
                <div className="px-4 pb-3 space-y-2.5 border-t border-cyber-border/20">
                  {/* 已有技能标签 */}
                  {member.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {member.skills.map((skill) => {
                        const cfg = CATEGORY_CONFIG[skill.category];
                        return (
                          <span
                            key={skill.id}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono ${cfg.bgColor} ${cfg.color} border ${cfg.borderColor}`}
                          >
                            {cfg.icon}
                            {skill.name}
                            <button
                              onClick={() => removeSkill(member.id, skill.id)}
                              className="ml-0.5 opacity-40 hover:opacity-100 transition-opacity"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* 快捷预设 */}
                  {(Object.keys(SKILL_PRESETS) as SkillCategory[]).map((cat) => {
                    const cfg = CATEGORY_CONFIG[cat];
                    return (
                      <div key={cat} className="space-y-1">
                        <button
                          onClick={() => setShowPresets(showPresets === cat ? null : cat)}
                          className={`flex items-center gap-1.5 text-[10px] font-mono ${cfg.color} opacity-60 hover:opacity-100 transition-opacity`}
                        >
                          {cfg.icon}
                          {cfg.label}预设
                        </button>
                        {showPresets === cat && (
                          <div className="flex flex-wrap gap-1">
                            {SKILL_PRESETS[cat].map((preset) => (
                              <button
                                key={preset}
                                onClick={() => handleAddSkill(member.id, preset, cat)}
                                disabled={member.skills.some((s) => s.name === preset)}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${cfg.bgColor} ${cfg.color} ${cfg.borderColor} disabled:opacity-20 hover:opacity-100 transition-opacity`}
                              >
                                + {preset}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* 自定义技能输入 */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && skillInput.trim()) {
                          handleAddSkill(member.id, skillInput, "tech");
                        }
                      }}
                      placeholder="自定义技能..."
                      className="w-full sm:w-auto sm:flex-1 bg-transparent text-[11px] text-gray-200 placeholder-cyber-muted/30 focus:outline-none border-b border-cyber-border/30 focus:border-cyber-cyan/30 font-mono py-0.5"
                    />
                    <button
                      onClick={() => handleAddSkill(member.id, skillInput, "tech")}
                      disabled={!skillInput.trim()}
                      className="px-2 py-0.5 text-[9px] font-mono text-cyber-cyan/50 border border-cyber-cyan/20 rounded disabled:opacity-20 active:text-cyber-cyan"
                    >
                      + 技术
                    </button>
                    <button
                      onClick={() => handleAddSkill(member.id, skillInput, "product")}
                      disabled={!skillInput.trim()}
                      className="px-2 py-0.5 text-[9px] font-mono text-amber-400/50 border border-amber-400/20 rounded disabled:opacity-20 active:text-amber-400"
                    >
                      + 产品
                    </button>
                    <button
                      onClick={() => handleAddSkill(member.id, skillInput, "art")}
                      disabled={!skillInput.trim()}
                      className="px-2 py-0.5 text-[9px] font-mono text-violet-400/50 border border-violet-400/20 rounded disabled:opacity-20 active:text-violet-400"
                    >
                      + 美术
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddMember()}
              placeholder="新成员名称..."
              className="flex-1 bg-transparent text-sm text-gray-200 placeholder-cyber-muted/30 focus:outline-none border-b border-cyber-border/40 focus:border-cyber-magenta/40 font-mono py-1 transition-colors"
            />
            <button
              onClick={handleAddMember}
              disabled={!newMemberName.trim()}
              className="btn-neon flex items-center gap-1 px-3 py-1.5 bg-cyber-magenta/8 border border-cyber-magenta/25 rounded text-[11px] text-cyber-magenta/70 font-mono disabled:opacity-20 hover:text-cyber-magenta"
            >
              <Plus className="w-3 h-3" />
              添加
            </button>
          </div>
        </div>

        {/* 智能适配按钮 */}
        <button
          onClick={handleSmartMatch}
          disabled={!hasAnySkills}
          className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-mono border transition-all ${
            hasAnySkills
              ? "bg-gradient-to-r from-cyber-cyan/10 to-cyber-magenta/10 border-cyber-cyan/30 text-cyber-cyan hover:border-cyber-cyan/50 hover:shadow-[0_0_15px_rgba(0,255,213,0.15)]"
              : "bg-cyber-card/30 border-cyber-border/30 text-cyber-muted/30 cursor-not-allowed"
          }`}
        >
          <Zap className="w-4 h-4" />
          {hasAnySkills ? "智能适配赛道" : "请先添加团队成员技能"}
        </button>

        {trackMatches.length > 0 && (
          <div className="bg-cyber-card/30 border border-cyber-cyan/20 rounded-lg p-3 space-y-1.5">
            <h4 className="text-[10px] font-mono text-cyber-cyan/60 uppercase tracking-wider">适配结果 Top 5</h4>
            {trackMatches
              .filter((m) => m.score > 0)
              .slice(0, 5)
              .map((match) => {
                const track = useAppStore.getState().tracks.find((t) => t.id === match.trackId);
                return (
                  <div key={match.trackId} className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-gray-300 truncate max-w-[200px]">
                      {track?.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-cyber-muted/40">
                        {match.reasons.slice(0, 3).join("·")}
                      </span>
                      <span className={`text-[11px] font-mono ${
                        match.score >= 70 ? "text-emerald-400" :
                        match.score >= 40 ? "text-amber-400" : "text-gray-500"
                      }`}>
                        {match.score}%
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* 模式说明 */}
        <div className="bg-cyber-card/30 border border-cyber-border/30 rounded-lg p-3.5 space-y-1.5">
          <h4 className="text-[10px] font-mono text-cyber-muted/50 uppercase tracking-wider">打分模式</h4>
          <p className="text-[11px] text-cyber-muted/60 font-mono">
            <span className="text-cyber-cyan/80">队长独裁</span> — 仅采用队长打分
          </p>
          <p className="text-[11px] text-cyber-muted/60 font-mono">
            <span className="text-cyber-magenta/80">队员投票</span> — 全员打分取平均，方差 &gt; 2.0 标记争议
          </p>
        </div>
      </div>
    </div>
  );
}
