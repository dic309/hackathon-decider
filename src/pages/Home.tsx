import { useAppStore } from "@/store/useAppStore";
import TrackList from "@/components/TrackList";
import DimensionEditor from "@/components/DimensionEditor";
import ScoringRoom from "@/components/ScoringRoom";
import Dashboard from "@/components/Dashboard";
import { Filter, Sliders, PenTool, BarChart3, RotateCcw } from "lucide-react";
import type { TabType } from "@/types";

const tabs: { key: TabType; label: string; icon: React.ReactNode; shortLabel: string }[] = [
  { key: "tracks", label: "赛道筛选", shortLabel: "赛道", icon: <Filter className="w-4 h-4" /> },
  { key: "dimensions", label: "维度编辑", shortLabel: "维度", icon: <Sliders className="w-4 h-4" /> },
  { key: "scoring", label: "打分博弈", shortLabel: "打分", icon: <PenTool className="w-4 h-4" /> },
  { key: "dashboard", label: "决策看板", shortLabel: "看板", icon: <BarChart3 className="w-4 h-4" /> },
];

export default function Home() {
  const { currentTab, setCurrentTab, tracks, dimensions, members } = useAppStore();

  const handleReset = () => {
    if (confirm("确认重置所有数据？将恢复为默认赛道和维度。")) {
      localStorage.removeItem("hackathon-decider-state");
      window.location.reload();
    }
  };

  const activeTracks = tracks.filter((t) => !t.eliminated).length;

  return (
    <div className="min-h-screen min-h-dvh bg-cyber-bg flex flex-col">
      {/* 顶部标题栏 - 简洁版 */}
      <header className="sticky top-0 z-50 bg-cyber-bg/90 backdrop-blur-lg border-b border-cyber-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-5">
          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-5 rounded-full bg-gradient-to-b from-cyber-cyan to-cyber-magenta" />
              <h1 className="text-xs sm:text-sm font-mono font-bold tracking-wider text-gray-100">
                HACKATHON DECIDER
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-cyber-muted/40 sm:hidden">
                {activeTracks}赛道·{dimensions.length}维度·{members.length}人
              </span>
              <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono text-cyber-muted/50">
                <span>{activeTracks}赛道</span>
                <span className="text-cyber-border">|</span>
                <span>{dimensions.length}维度</span>
                <span className="text-cyber-border">|</span>
                <span>{members.length}成员</span>
              </div>
              <button
                onClick={handleReset}
                className="p-1.5 text-cyber-muted/30 active:text-cyber-muted/60 transition-colors"
                title="重置数据"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 桌面端标签导航 */}
          <nav className="hidden sm:flex gap-0.5 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setCurrentTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-mono border-b-2 transition-all ${
                  currentTab === tab.key
                    ? "text-cyber-cyan border-cyber-cyan"
                    : "text-cyber-muted/40 border-transparent active:text-cyber-muted/70"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-3 sm:px-5 py-4 sm:py-5 pb-20 sm:pb-5">
        {currentTab === "tracks" && <TrackList />}
        {currentTab === "dimensions" && <DimensionEditor />}
        {currentTab === "scoring" && <ScoringRoom />}
        {currentTab === "dashboard" && <Dashboard />}
      </main>

      {/* 移动端底部导航 */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-cyber-bg/95 backdrop-blur-lg border-t border-cyber-border/50 pb-[env(safe-area-inset-bottom)]">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setCurrentTab(tab.key)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors ${
                currentTab === tab.key
                  ? "text-cyber-cyan"
                  : "text-cyber-muted/40 active:text-cyber-muted/70"
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-mono">{tab.shortLabel}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* 底部 - 桌面端 */}
      <footer className="hidden sm:block py-3">
        <p className="text-center text-[9px] font-mono text-cyber-muted/20">
          Hackathon Decider V1.0
        </p>
      </footer>
    </div>
  );
}
