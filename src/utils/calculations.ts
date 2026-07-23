import type { Dimension, Score, TeamMember } from "@/types";

export function calculateTrackScore(
  trackId: string,
  dimensions: Dimension[],
  scores: Score[],
  members: TeamMember[],
  mode: "dictator" | "vote"
): number {
  const captain = members.find((m) => m.role === "captain");

  return dimensions.reduce((total, dim) => {
    const dimScores = scores.filter(
      (s) => s.trackId === trackId && s.dimensionId === dim.id
    );

    let avgScore: number;
    if (mode === "dictator" && captain) {
      avgScore =
        dimScores.find((s) => s.memberId === captain.id)?.value ?? 0;
    } else {
      if (dimScores.length === 0) return total;
      avgScore =
        dimScores.reduce((sum, s) => sum + s.value, 0) / dimScores.length;
    }

    return total + avgScore * (dim.weight / 100);
  }, 0);
}

export function calculateVariance(
  trackId: string,
  dimensionId: string,
  scores: Score[]
): number {
  const dimScores = scores
    .filter((s) => s.trackId === trackId && s.dimensionId === dimensionId)
    .map((s) => s.value);

  if (dimScores.length <= 1) return 0;
  const mean = dimScores.reduce((a, b) => a + b, 0) / dimScores.length;
  return (
    dimScores.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) /
    dimScores.length
  );
}

export function getDimensionAvgScore(
  trackId: string,
  dimensionId: string,
  scores: Score[],
  members: TeamMember[],
  mode: "dictator" | "vote"
): number {
  const captain = members.find((m) => m.role === "captain");
  const dimScores = scores.filter(
    (s) => s.trackId === trackId && s.dimensionId === dimensionId
  );

  if (dimScores.length === 0) return 0;

  if (mode === "dictator" && captain) {
    return dimScores.find((s) => s.memberId === captain.id)?.value ?? 0;
  }
  return dimScores.reduce((sum, s) => sum + s.value, 0) / dimScores.length;
}

export function generateRecommendation(
  trackId: string,
  trackName: string,
  dimensions: Dimension[],
  scores: Score[],
  members: TeamMember[],
  mode: "dictator" | "vote",
  allTrackScores: { id: string; name: string; score: number }[]
): string {
  const totalScore = calculateTrackScore(
    trackId,
    dimensions,
    scores,
    members,
    mode
  );
  const maxDim = dimensions.reduce((best, dim) => {
    const avg = getDimensionAvgScore(trackId, dim.id, scores, members, mode);
    return avg > best.score ? { dim, score: avg } : best;
  }, { dim: dimensions[0], score: 0 });

  const rank =
    allTrackScores
      .sort((a, b) => b.score - a.score)
      .findIndex((t) => t.id === trackId) + 1;

  if (rank === 1) {
    return `「${trackName}」综合得分最高，尤其在「${maxDim.dim.name}」维度表现突出（${maxDim.score.toFixed(1)}分），建议作为主攻方向。`;
  }
  return `「${trackName}」排名第${rank}，但「${maxDim.dim.name}」维度达${maxDim.score.toFixed(1)}分，48小时内易出成果，可作备选。`;
}
