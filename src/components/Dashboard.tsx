import { useMemo, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import {
  calculateTrackScore,
  calculateVariance,
  generateRecommendation,
} from "@/utils/calculations";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Radar, Bar } from "react-chartjs-2";
import { Download, FileText, AlertTriangle } from "lucide-react";

ChartJS.register(
  RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement
);

const COLORS = [
  { bg: "rgba(0, 255, 213, 0.08)", border: "#00ffd5", bar: "rgba(0, 255, 213, 0.6)" },
  { bg: "rgba(255, 0, 255, 0.08)", border: "#ff00ff", bar: "rgba(255, 0, 255, 0.6)" },
  { bg: "rgba(255, 208, 0, 0.08)", border: "#ffd000", bar: "rgba(255, 208, 0, 0.6)" },
  { bg: "rgba(0, 150, 255, 0.08)", border: "#0096ff", bar: "rgba(0, 150, 255, 0.6)" },
  { bg: "rgba(255, 100, 100, 0.08)", border: "#ff6464", bar: "rgba(255, 100, 100, 0.6)" },
];

export default function Dashboard() {
  const { tracks, dimensions, members, scores, scoringMode, exportState, importState } = useAppStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const activeTracks = useMemo(() => tracks.filter((t) => !t.eliminated), [tracks]);

  const trackScores = useMemo(
    () =>
      activeTracks.map((t) => ({
        id: t.id,
        name: t.name,
        score: calculateTrackScore(t.id, dimensions, scores, members, scoringMode),
      })).sort((a, b) => b.score - a.score),
    [activeTracks, dimensions, scores, members, scoringMode]
  );

  const radarData = useMemo(() => ({
    labels: dimensions.map((d) => d.name),
    datasets: activeTracks.map((track, idx) => ({
      label: track.name.length > 10 ? track.name.slice(0, 10) + "..." : track.name,
      data: dimensions.map((d) => {
        const dimScores = scores.filter((s) => s.trackId === track.id && s.dimensionId === d.id);
        if (dimScores.length === 0) return 0;
        const captain = members.find((m) => m.role === "captain");
        if (scoringMode === "dictator" && captain) {
          return dimScores.find((s) => s.memberId === captain.id)?.value || 0;
        }
        return dimScores.reduce((sum, s) => sum + s.value, 0) / dimScores.length;
      }),
      backgroundColor: COLORS[idx % COLORS.length].bg,
      borderColor: COLORS[idx % COLORS.length].border,
      borderWidth: 1.5,
      pointBackgroundColor: COLORS[idx % COLORS.length].border,
      pointBorderColor: "#0a0a0f",
      pointBorderWidth: 1,
      pointRadius: 2,
    })),
  }), [activeTracks, dimensions, scores, members, scoringMode]);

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
      legend: { position: "bottom" as const, labels: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" }, boxWidth: 10, padding: 12 } },
      tooltip: { backgroundColor: "#12121aee", borderColor: "#1e1e2e", borderWidth: 1, titleFont: { family: "JetBrains Mono", size: 10 }, bodyFont: { family: "JetBrains Mono", size: 10 }, padding: 8 },
    },
  };

  const barData = useMemo(() => ({
    labels: trackScores.map((t) => t.name.length > 15 ? t.name.slice(0, 15) + "..." : t.name),
    datasets: [{
      label: "综合得分",
      data: trackScores.map((t) => Number(t.score.toFixed(2))),
      backgroundColor: trackScores.map((_, idx) => COLORS[idx % COLORS.length].bar),
      borderColor: trackScores.map((_, idx) => COLORS[idx % COLORS.length].border),
      borderWidth: 1,
      borderRadius: 3,
    }],
  }), [trackScores]);

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y" as const,
    scales: {
      x: { beginAtZero: true, max: 10, ticks: { color: "#6b728088", font: { size: 9, family: "JetBrains Mono" } }, grid: { color: "rgba(255,255,255,0.03)" } },
      y: { ticks: { color: "#9ca3af", font: { size: 10, family: "JetBrains Mono" } }, grid: { display: false } },
    },
    plugins: { legend: { display: false }, tooltip: { backgroundColor: "#12121aee", borderColor: "#1e1e2e", borderWidth: 1, titleFont: { family: "JetBrains Mono", size: 10 }, bodyFont: { family: "JetBrains Mono", size: 10 }, padding: 8 } },
  };

  const recommendations = useMemo(
    () => activeTracks.map((track) => generateRecommendation(track.id, track.name, dimensions, scores, members, scoringMode, trackScores)),
    [activeTracks, dimensions, scores, members, scoringMode, trackScores]
  );

  const varianceMap = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    activeTracks.forEach((track) => {
      map[track.id] = {};
      dimensions.forEach((dim) => { map[track.id][dim.id] = calculateVariance(track.id, dim.id, scores); });
    });
    return map;
  }, [activeTracks, dimensions, scores]);

  const handleExport = () => {
    const json = exportState();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `hackathon-decision-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    let md = `# 黑客松赛道决策报告\n\n## 综合排名\n\n| 排名 | 赛道 | 综合得分 |\n|------|------|----------|\n`;
    trackScores.forEach((t, i) => { md += `| ${i + 1} | ${t.name} | ${t.score.toFixed(2)} |\n`; });
    md += `\n## 推荐理由\n\n`;
    recommendations.forEach((r) => { md += `- ${r}\n`; });
    md += `\n## 评估维度\n\n`;
    dimensions.forEach((d) => { md += `- **${d.name}** (权重: ${d.weight.toFixed(0)}%)\n`; });
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `hackathon-report-${Date.now()}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { const text = ev.target?.result as string; importState(text); };
    reader.readAsText(file);
  };

  if (activeTracks.length === 0) {
    return <div className="flex items-center justify-center h-64 text-cyber-muted/40 text-sm font-mono">请先在「赛道筛选」中添加候选赛道</div>;
  }

  return (
    <div className="space-y-5">
      {/* 图表区 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="bg-cyber-card/30 border border-cyber-border/30 rounded-lg p-3 sm:p-4">
          <h3 className="text-[10px] font-mono text-cyber-muted/50 uppercase tracking-wider mb-3">雷达对比</h3>
          <div className="h-[250px] sm:h-[320px]"><Radar data={radarData} options={radarOptions} /></div>
        </div>
        <div className="bg-cyber-card/30 border border-cyber-border/30 rounded-lg p-3 sm:p-4">
          <h3 className="text-[10px] font-mono text-cyber-muted/50 uppercase tracking-wider mb-3">综合排名</h3>
          <div className="h-[250px] sm:h-[320px]"><Bar data={barData} options={barOptions} /></div>
        </div>
      </div>

      {/* 推荐语 */}
      <div className="space-y-2.5">
        <h3 className="text-[10px] font-mono text-cyber-muted/50 uppercase tracking-wider">AI推荐理由</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {trackScores.map((track, idx) => {
            const hasVariance = dimensions.some((d) => (varianceMap[track.id]?.[d.id] || 0) > 2.0);
            return (
              <div
                key={track.id}
                className={`bg-cyber-card/40 border rounded-lg p-3.5 space-y-2 transition-colors ${
                  idx === 0 ? "border-cyber-cyan/30" : "border-cyber-border/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-mono font-medium text-gray-200 text-[12px]">
                    <span className={idx === 0 ? "text-cyber-cyan" : "text-cyber-muted/50"}>#{idx + 1}</span>{" "}
                    {track.name.length > 14 ? track.name.slice(0, 14) + "..." : track.name}
                  </h4>
                  <span className={`text-sm font-mono ${idx === 0 ? "neon-text-cyan" : "text-gray-400"}`}>
                    {track.score.toFixed(2)}
                  </span>
                </div>
                <p className="text-[11px] text-cyber-muted/60 font-mono leading-relaxed">
                  {recommendations[idx]}
                </p>
                {hasVariance && (
                  <div className="flex items-center gap-1 text-[9px] font-mono text-cyber-yellow/60">
                    <AlertTriangle className="w-2.5 h-2.5" />
                    部分维度存在争议
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 导出 */}
      <div className="flex items-center gap-2.5 pt-1">
        <button onClick={handleExport} className="btn-neon flex items-center gap-1.5 px-3.5 py-2 bg-cyber-card/40 border border-cyber-cyan/30 rounded-lg text-cyber-cyan/70 text-[11px] font-mono hover:text-cyber-cyan hover:border-cyber-cyan/50">
          <Download className="w-3.5 h-3.5" />导出JSON
        </button>
        <button onClick={handleExportMarkdown} className="btn-neon flex items-center gap-1.5 px-3.5 py-2 bg-cyber-card/40 border border-cyber-magenta/30 rounded-lg text-cyber-magenta/70 text-[11px] font-mono hover:text-cyber-magenta hover:border-cyber-magenta/50">
          <FileText className="w-3.5 h-3.5" />导出报告
        </button>
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
        <button onClick={() => fileRef.current?.click()} className="px-3.5 py-2 bg-cyber-card/40 border border-cyber-border/30 rounded-lg text-cyber-muted/40 text-[11px] font-mono hover:text-cyber-muted transition-colors">
          导入JSON
        </button>
      </div>
    </div>
  );
}
