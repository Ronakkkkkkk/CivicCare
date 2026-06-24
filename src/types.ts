export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface AIAnalysis {
  confidence: number;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  estimatedCost: string;
  impactMetrics: string;
  recommendedAction: string;
  categoryExplanation: string;
  priorityScore: number; // 0 to 100
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: "Roads & Sidewalks" | "Water & Sanitation" | "Power & Lighting" | "Trash & Environment" | "Public Space";
  severity: "low" | "medium" | "high" | "critical";
  status: "reported" | "verified" | "dispatched" | "resolved";
  lat: number; // Y-percent or real lat in simulated area
  lng: number; // X-percent or real lng in simulated area
  reportedBy: string;
  reportedAt: string;
  imageUrl?: string;
  upvotes: number;
  userUpvoted?: boolean;
  volunteers: string[];
  userVolunteered?: boolean;
  resolutionCrew?: string | null;
  aiAnalysis?: AIAnalysis | null;
  comments: Comment[];
  history: {
    status: "reported" | "verified" | "dispatched" | "resolved";
    timestamp: string;
    description: string;
  }[];
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  karmaPoints: number;
  level: string;
  badges: string[];
  reportsCount: number;
  verificationsCount: number;
  isCurrentUser?: boolean;
}

export interface PredictiveInsight {
  id: string;
  title: string;
  summary: string;
  recommendation: string;
  confidence: number; // percentage
  affectedArea: string;
  urgency: "low" | "medium" | "high";
  infrastructureAtRisk: string;
}

export interface UserStats {
  userId: string;
  name: string;
  karmaPoints: number;
  level: string;
  reportsCount: number;
  verificationsCount: number;
  volunteeredCount: number;
  badges: string[];
}
