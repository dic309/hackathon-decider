## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        UI["React SPA"]
        Store["Zustand 状态管理"]
        Chart["Chart.js 可视化"]
    end
    subgraph "持久化层"
        LS["localStorage"]
        Export["JSON 导出/导入"]
    end
    UI --> Store
    Store --> Chart
    Store --> LS
    Store --> Export
```

纯前端SPA架构，无后端服务。使用localStorage做本地持久化，JSON文件导入/导出实现数据共享。

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 状态管理：Zustand
- 可视化：Chart.js@4 + react-chartjs-2
- 后端：无
- 数据库：无（localStorage持久化）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含标签页切换（赛道筛选/维度编辑/打分博弈/决策看板） |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Track ||--o{ Score : has
    Dimension ||--o{ Score : defines
    TeamMember ||--o{ Score : gives
    
    Track {
        string id
        string name
        string description
        string link
        boolean eliminated
    }
    Dimension {
        string id
        string name
        number weight
        number order
    }
    TeamMember {
        string id
        string name
        string role
    }
    Score {
        string id
        string trackId
        string dimensionId
        string memberId
        number value
    }
```

### 4.2 数据定义

```typescript
interface Track {
  id: string;
  name: string;
  description: string;
  link: string;
  eliminated: boolean;
}

interface Dimension {
  id: string;
  name: string;
  weight: number; // 0-100, 所有维度归一化后总和为100
  order: number;
  anchors?: string[]; // 1分和10分的文字锚点描述
}

interface TeamMember {
  id: string;
  name: string;
  role: 'captain' | 'member';
}

interface Score {
  id: string;
  trackId: string;
  dimensionId: string;
  memberId: string;
  value: number; // 1-10
}

interface AppState {
  tracks: Track[];
  dimensions: Dimension[];
  members: TeamMember[];
  scores: Score[];
  scoringMode: 'dictator' | 'vote'; // 队长独裁/队员投票
  currentTab: 'tracks' | 'dimensions' | 'scoring' | 'dashboard';
}
```

## 5. 核心计算逻辑

### 5.1 综合评分

```typescript
// 单个赛道综合得分
function calculateTrackScore(
  trackId: string,
  dimensions: Dimension[],
  scores: Score[],
  members: TeamMember[],
  mode: 'dictator' | 'vote'
): number {
  const captain = members.find(m => m.role === 'captain');
  
  return dimensions.reduce((total, dim) => {
    const dimScores = scores.filter(
      s => s.trackId === trackId && s.dimensionId === dim.id
    );
    
    let avgScore: number;
    if (mode === 'dictator' && captain) {
      avgScore = dimScores.find(s => s.memberId === captain.id)?.value ?? 0;
    } else {
      avgScore = dimScores.reduce((sum, s) => sum + s.value, 0) / dimScores.length;
    }
    
    return total + avgScore * (dim.weight / 100);
  }, 0);
}
```

### 5.2 方差计算

```typescript
function calculateVariance(
  trackId: string,
  dimensionId: string,
  scores: Score[]
): number {
  const dimScores = scores
    .filter(s => s.trackId === trackId && s.dimensionId === dimensionId)
    .map(s => s.value);
  
  const mean = dimScores.reduce((a, b) => a + b, 0) / dimScores.length;
  return dimScores.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / dimScores.length;
}
```

### 5.3 权重归一化

```typescript
function normalizeWeights(dimensions: Dimension[]): Dimension[] {
  const total = dimensions.reduce((sum, d) => sum + d.weight, 0);
  if (total === 0) return dimensions;
  return dimensions.map(d => ({ ...d, weight: (d.weight / total) * 100 }));
}
```

## 6. localStorage 持久化策略

- key: `hackathon-decider-state`
- 每次状态变更自动序列化存储
- 页面加载时自动反序列化恢复
- 提供"导出JSON"和"导入JSON"功能用于跨设备共享
