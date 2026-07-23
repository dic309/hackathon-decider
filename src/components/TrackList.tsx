import { useState, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Search, Upload, Trash2, RotateCcw, ChevronDown, ChevronUp, X, FileUp, Zap, ArrowUpDown } from "lucide-react";

export default function TrackList() {
  const { tracks, addTracks, toggleEliminated, searchQuery, setSearchQuery, importState, trackMatches, calculateMatches, members } = useAppStore();
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [showCold, setShowCold] = useState(false);
  const [sortByMatch, setSortByMatch] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeTracks = tracks.filter((t) => !t.eliminated);
  const coldTracks = tracks.filter((t) => t.eliminated);

  const filteredActive = activeTracks.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredCold = coldTracks.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 按匹配度排序
  const sortedActive = sortByMatch && trackMatches.length > 0
    ? [...filteredActive].sort((a, b) => {
        const ma = trackMatches.find((m) => m.trackId === a.id);
        const mb = trackMatches.find((m) => m.trackId === b.id);
        return (mb?.score || 0) - (ma?.score || 0);
      })
    : filteredActive;

  const hasAnySkills = members.some((m) => m.skills.length > 0);

  // 提取描述中的结构化信息
  const parseDescription = (desc: string) => {
    const parts = desc.split("|").map((p) => p.trim());
    return {
      prize: parts[0] || "",
      type: parts[1] || "",
      company: parts[2] || "",
      direction: parts[3] || "",
    };
  };

  const typeColor = (type: string) => {
    if (type.includes("纯软件")) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/20";
    if (type.includes("硬件") || type.includes("穿戴") || type.includes("具身") || type.includes("VR")) return "bg-amber-500/15 text-amber-400 border-amber-500/20";
    if (type.includes("软硬")) return "bg-violet-500/15 text-violet-400 border-violet-500/20";
    if (type.includes("无限制")) return "bg-sky-500/15 text-sky-400 border-sky-500/20";
    return "bg-gray-500/15 text-gray-400 border-gray-500/20";
  };

  const handleImport = () => {
    if (importText.trim()) {
      addTracks(importText);
      setImportText("");
      setShowImport(false);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (file.name.endsWith(".json")) {
        try {
          const data = JSON.parse(text);
          if (data.tracks) {
            importState(JSON.stringify(data));
          } else if (Array.isArray(data)) {
            const lines = data
              .map((d: Record<string, string>) =>
                [d.name || "", d.description || "", d.link || ""].join(" | ")
              )
              .join("\n");
            addTracks(lines);
          }
        } catch { /* ignore */ }
      } else {
        addTracks(text);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索赛道..."
            className="w-full pl-9 pr-4 py-2 bg-cyber-card/60 border border-cyber-border/60 rounded-lg text-sm text-gray-200 placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan/50 transition-colors"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-muted hover:text-gray-300">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {hasAnySkills && (
          <>
            <button
              onClick={() => { calculateMatches(); setSortByMatch(true); }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono border transition-all ${
                sortByMatch && trackMatches.length > 0
                  ? "bg-cyber-cyan/15 border-cyber-cyan/50 text-cyber-cyan"
                  : "bg-cyber-card/60 border-cyber-border/60 text-cyber-muted hover:text-gray-300 hover:border-cyber-cyan/30"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              智能排序
            </button>
            {sortByMatch && trackMatches.length > 0 && (
              <button
                onClick={() => setSortByMatch(false)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-cyber-border/60 text-cyber-muted hover:text-gray-300"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                默认排序
              </button>
            )}
          </>
        )}
        <button
          onClick={() => setShowImport(!showImport)}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono border transition-all ${
            showImport
              ? "bg-cyber-cyan/15 border-cyber-cyan/50 text-cyber-cyan"
              : "bg-cyber-card/60 border-cyber-border/60 text-cyber-muted hover:text-gray-300 hover:border-cyber-cyan/30"
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          批量导入
        </button>
        <input ref={fileRef} type="file" accept=".csv,.json,.txt" className="hidden" onChange={handleFileImport} />
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-cyber-card/60 border border-cyber-border/60 rounded-lg text-xs font-mono text-cyber-muted hover:text-gray-300 hover:border-cyber-magenta/30 transition-all"
        >
          <FileUp className="w-3.5 h-3.5" />
          文件导入
        </button>
      </div>

      {/* 批量导入区 */}
      {showImport && (
        <div className="neon-border rounded-lg p-4 space-y-3">
          <p className="text-[11px] text-cyber-muted/80 font-mono">
            每行一个赛道，格式：赛道名 | 简述 | 链接
          </p>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={"AI赛道 | 大模型应用落地 | https://...\nWeb3赛道 | 区块链去中心化 | https://..."}
            rows={4}
            className="w-full p-3 bg-cyber-bg border border-cyber-border/60 rounded-lg text-sm text-gray-200 placeholder-cyber-muted/40 focus:outline-none focus:border-cyber-cyan/50 font-mono resize-none"
          />
          <button
            onClick={handleImport}
            disabled={!importText.trim()}
            className="btn-neon px-5 py-1.5 bg-cyber-cyan/10 border border-cyber-cyan/40 rounded-lg text-cyber-cyan text-xs font-mono disabled:opacity-30 disabled:cursor-not-allowed"
          >
            确认导入
          </button>
        </div>
      )}

      {/* 候选赛道 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono text-cyber-muted uppercase tracking-wider">
            候选赛道 <span className="text-cyber-cyan">{filteredActive.length}</span>
          </h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          {sortedActive.map((track) => {
            const info = parseDescription(track.description);
            const match = trackMatches.find((m) => m.trackId === track.id);
            return (
              <div
                key={track.id}
                className={`group relative bg-cyber-card/40 border rounded-lg px-4 py-3 hover:bg-cyber-card/70 transition-all duration-200 ${
                  match && match.score >= 70 ? "border-emerald-500/30" :
                  match && match.score >= 40 ? "border-cyber-cyan/20" :
                  "border-cyber-border/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {/* 赛道名 + 匹配度 */}
                    <div className="flex items-center gap-2">
                      <h4 className="font-mono font-medium text-gray-100 text-[13px] leading-snug">
                        {track.name}
                      </h4>
                      {match && match.score > 0 && (
                        <span className={`shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          match.score >= 70 ? "bg-emerald-500/15 text-emerald-400" :
                          match.score >= 40 ? "bg-amber-500/15 text-amber-400" :
                          "bg-gray-500/10 text-gray-500"
                        }`}>
                          {match.score}%适配
                        </span>
                      )}
                    </div>
                    {/* 标签行 */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {info.prize && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyber-cyan/10 text-cyber-cyan/80 border border-cyber-cyan/15">
                          {info.prize}
                        </span>
                      )}
                      {info.type && (
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono border ${typeColor(info.type)}`}>
                          {info.type}
                        </span>
                      )}
                      {info.company && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-gray-500/10 text-gray-400 border border-gray-500/15">
                          {info.company}
                        </span>
                      )}
                    </div>
                    {/* 方向 */}
                    {info.direction && (
                      <p className="text-[11px] text-cyber-muted/70 leading-relaxed line-clamp-2">
                        {info.direction}
                      </p>
                    )}
                    {/* 匹配理由 */}
                    {match && match.reasons.length > 0 && (
                      <p className="text-[10px] text-emerald-400/50 font-mono">
                        匹配技能：{match.reasons.join(" · ")}
                      </p>
                    )}
                  </div>
                  {/* 淘汰按钮 */}
                  <button
                    onClick={() => toggleEliminated(track.id)}
                    className="shrink-0 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 px-2 py-1 bg-cyber-magenta/8 border border-cyber-magenta/20 rounded text-[10px] text-cyber-magenta/60 active:text-cyber-magenta active:bg-cyber-magenta/15 transition-all"
                    title="淘汰此赛道"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span className="hidden sm:inline">淘汰</span>
                  </button>
                </div>
              </div>
            );
          })}
          {filteredActive.length === 0 && (
            <div className="col-span-full py-12 text-center text-cyber-muted/50 text-sm font-mono">
              暂无候选赛道，请导入赛道数据
            </div>
          )}
        </div>
      </div>

      {/* 冷宫区 */}
      {coldTracks.length > 0 && (
        <div className="space-y-2 pt-2">
          <button
            onClick={() => setShowCold(!showCold)}
            className="flex items-center gap-2 text-xs font-mono text-cyber-muted/50 hover:text-cyber-muted transition-colors"
          >
            {showCold ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            已淘汰 ({filteredCold.length})
          </button>
          {showCold && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {filteredCold.map((track) => (
                <div
                  key={track.id}
                  className="bg-cyber-card/20 border border-cyber-border/20 rounded-lg px-4 py-2.5 opacity-40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-gray-500 text-xs line-through truncate">
                      {track.name}
                    </span>
                    <button
                      onClick={() => toggleEliminated(track.id)}
                      className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] text-cyber-cyan/40 hover:text-cyber-cyan transition-colors"
                      title="恢复此赛道"
                    >
                      <RotateCcw className="w-3 h-3" />
                      恢复
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
