import { useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { calculateVariance, getDimensionAvgScore } from "@/utils/calculations";
import { AlertTriangle, Crown, Users } from "lucide-react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const TRACK_COLORS = [
  { bg: "rgba(0, 255, 213, 0.1)", border: "#00ffd5" },
  { bg: "rgba(255, 0, 255, 0.1)", border: "#ff00ff" },
  { bg: "rgba(255, 208, 0, 0.1)", border: "#ffd000" },
  { bg: "rgba(0, 150, 255, 0.1)", border: "#0096ff" },
  { bg: "rgba(255, 100, 100, 0.1)", border: "#ff6464" },
];

export default function ScoringRoom() {
  const { tracks, dimensions, members, scores, scoringMode, setScoringMode, setScore } = useAppStore();
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  const activeTracks = useMemo(() => tracks.filter((t) => !t.eliminated), [tracks]);
  const currentTrack = activeTracks.find((t) => t.id === selectedTrackId) || activeTracks[0];
  const currentTrackId = currentTrack?.id || null;

  const radarData = useMemo(() => {
    if (!currentTrackId) return null;
    return {
      labels: dimensions.map((d) => d.name),
      datasets: [{
        label: currentTrack?.name || "",
        data: dimensions.map((d) => getDimensionAvgScore(currentTrackId, d.id, scores, members, scoringMode)),
        backgroundColor: TRACK_COLORS[0].bg,
        borderColor: TRACK_COLORS[0].border,
        borderWidth: 1.5,
        pointBackgroundColor: TRACK_COLORS[0].border,
        pointBorderColor: "#0a0a0f",
        pointBorderWidth: 1,
        pointRadius: 3,
      }],
    };
  }, [currentTrackId, dimensions, scores, members, scoringMode, currentTrack]);

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 10,
        ticks: { stepSize: 2, color: "#6b728066", backdropColor: "transparent", font: { size: 9 } },
        grid: { color: "rgba(255,255,255,0.04)" },
        pointLabels: { color: "#9ca3af", font: { size: 10, family: "JetBrains Mono" } },
        angleLines: { color: "rgba(255,255,255,0.04)" },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#12121aee",
        borderColor: "#1e1e2e",
        borderWidth: 1,
        titleFont: { family: "JetBrains Mono", size: 11 },
        bodyFont: { family: "JetBrains Mono", size: 11 },
        padding: 8,
      },
    },
  };

  const varianceWarnings = useMemo(() => {
    if (!currentTrackId || scoringMode === "dictator") return [];
    return dimensions
      .map((d) => ({ dimId: d.id, dimName: d.name, variance: calculateVariance(currentTrackId, d.id, scores) }))
      .filter((v) => v.variance > 2.0);
  }, [currentTrackId, dimensions, scores, scoringMode]);

  const getScoreForMember = (trackId: string, dimId: string, memberId: string) => {
    return scores.find((s) => s.trackId === trackId && s.dimensionId === dimId && s.memberId === memberId)?.value || 5;
  };

  if (activeTracks.length === 0) {
    return <div className="flex items-center justify-center h-64 text-cyber-muted/40 text-sm font-mono">请先在「赛道筛选」中添加候选赛道</div>;
  }
  if (dimensions.length === 0) {
    return <div className="flex items-center justify-center h-64 text-cyber-muted/40 text-sm font-mono">请先在「维度编辑」中设置评估维度</div>;
  }

  return (
    <div className="space-y-5">
      {/* 模式切换 */}
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-mono text-cyber-muted/40 uppercase tracking-wider">模式</span>
        <button
          onClick={() => setScoringMode("dictator")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-mono border transition-all ${
            scoringMode === "dictator"
              ? "bg-cyber-cyan/10 border-cyber-cyan/40 text-cyber-cyan"
              : "bg-cyber-card/40 border-cyber-border/40 text-cyber-muted/50 hover:text-cyber-muted"
          }`}
        >
          <Crown className="w-3 h-3" />
          队长独裁
        </button>
        <button
          onClick={() => setScoringMode("vote")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-mono border transition-all ${
            scoringMode === "vote"
              ? "bg-cyber-magenta/10 border-cyber-magenta/40 text-cyber-magenta"
              : "bg-cyber-card/40 border-cyber-border/40 text-cyber-muted/50 hover:text-cyber-muted"
          }`}
        >
          <Users className="w-3 h-3" />
          队员投票
        </button>
      </div>

      {/* 赛道选择器 */}
      <div className="flex gap-1.5 flex-wrap">
        {activeTracks.map((track, idx) => (
          <button
            key={track.id}
            onClick={() => setSelectedTrackId(track.id)}
            className={`px-3 py-1.5 rounded text-[11px] font-mono border transition-all ${
              track.id === currentTrackId
                ? "border-cyber-cyan/40 text-cyber-cyan bg-cyber-cyan/8"
                : "border-cyber-border/30 text-cyber-muted/40 bg-cyber-card/30 hover:text-cyber-muted"
            }`}
          >
            {track.name.length > 12 ? track.name.slice(0, 12) + "..." : track.name}
          </button>
        ))}
      </div>

      {/* 评分区 + 雷达图 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* 评分卡 */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-mono text-cyber-muted uppercase tracking-wider">
            {currentTrack?.name}
          </h3>
          {dimensions.map((dim) => (
            <div key={dim.id} className="bg-cyber-card/30 border border-cyber-border/30 rounded-lg px-4 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-mono text-gray-300">{dim.name}</span>
                <span className="text-[10px] font-mono text-cyber-cyan/50">{dim.weight.toFixed(0)}%</span>
              </div>
              {(scoringMode === "dictator" ? members.filter((m) => m.role === "captain") : members).map((member) => (
                <div key={member.id} className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-cyber-muted/50 min-w-[48px]">{member.name}</span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={getScoreForMember(currentTrackId, dim.id, member.id)}
                    onChange={(e) => setScore(currentTrackId, dim.id, member.id, Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-[12px] font-mono text-gray-300 min-w-[20px] text-right">
                    {getScoreForMember(currentTrackId, dim.id, member.id)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-mono text-cyber-muted/40">
                  均分 <span className="text-gray-300">{getDimensionAvgScore(currentTrackId, dim.id, scores, members, scoringMode).toFixed(1)}</span>
                </span>
                <span className="font-mono text-cyber-muted/25">{dim.anchorLow} → {dim.anchorHigh}</span>
              </div>
              {scoringMode === "vote" && calculateVariance(currentTrackId, dim.id, scores) > 2.0 && (
                <div className="flex items-center gap-1 text-[10px] text-cyber-yellow/80 font-mono">
                  <AlertTriangle className="w-3 h-3" />
                  争议较大（方差 {calculateVariance(currentTrackId, dim.id, scores).toFixed(2)}）
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 雷达图 */}
        <div className="bg-cyber-card/30 border border-cyber-border/30 rounded-lg p-4">
          <h3 className="text-[10px] font-mono text-cyber-muted/50 uppercase tracking-wider mb-3">雷达图</h3>
          <div className="h-[220px] sm:h-[280px]">
            {radarData && <Radar data={radarData} options={radarOptions} />}
          </div>
          {varianceWarnings.length > 0 && (
            <div className="mt-3 space-y-1">
              {varianceWarnings.map((w) => (
                <div key={w.dimId} className="flex items-center gap-1 text-[9px] font-mono text-cyber-yellow/60">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {w.dimName} 方差 {w.variance.toFixed(2)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
