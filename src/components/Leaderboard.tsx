import React from "react";
import { 
  Trophy, 
  Sparkles
} from "lucide-react";
import { LeaderboardEntry } from "../types";

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[];
  currentUserStats: LeaderboardEntry | null;
}

// Badge definition mapping to aesthetic details in light mode
const BADGE_DETAILS: { [key: string]: { icon: string; bg: string; border: string; text: string; desc: string } } = {
  "First Responder": {
    icon: "🚨",
    bg: "bg-rose-50",
    border: "border-rose-100",
    text: "text-rose-600",
    desc: "Authored high-priority safety reports within minutes of detection."
  },
  "Water Warden": {
    icon: "💧",
    bg: "bg-sky-50",
    border: "border-sky-100",
    text: "text-sky-600",
    desc: "Successfully flagged water main ruptures or leakage to prevent roadbed collapse."
  },
  "Pothole Patrol": {
    icon: "🕳️",
    bg: "bg-slate-100",
    border: "border-slate-200",
    text: "text-slate-600",
    desc: "First resident to map major asphalt and sidewalk fissures."
  },
  "Eco-Warrior": {
    icon: "🌱",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
    text: "text-emerald-600",
    desc: "Enlisted as a trail-cleanup volunteer to recover hazardous forest waste."
  },
  "Night Owl": {
    icon: "💡",
    bg: "bg-amber-50",
    border: "border-amber-100",
    text: "text-amber-600",
    desc: "Identified streetlight grid outages to restore pedestrian security."
  },
  "Problem Solver": {
    icon: "🛠️",
    bg: "bg-indigo-50",
    border: "border-indigo-100",
    text: "text-indigo-600",
    desc: "Initiated a successful hazard report resolving a public space issue."
  },
  "Eagle Eye": {
    icon: "🦅",
    bg: "bg-violet-50",
    border: "border-violet-100",
    text: "text-violet-600",
    desc: "Contributed 10+ neighbor upvotes to verify active reports."
  },
  "Active Citizen": {
    icon: "🤝",
    bg: "bg-blue-50",
    border: "border-blue-100",
    text: "text-blue-600",
    desc: "Consistently engaged in local coordination and community voting."
  },
  "Good Neighbor": {
    icon: "❤️",
    bg: "bg-red-50",
    border: "border-red-100",
    text: "text-red-600",
    desc: "Signed up as a volunteer on critical public recreation defects."
  },
  "Civic Champion": {
    icon: "👑",
    bg: "bg-amber-50/50",
    border: "border-amber-200",
    text: "text-amber-700",
    desc: "Crossed the 300 Karma Points milestone."
  }
};

export default function Leaderboard({
  leaderboard,
  currentUserStats
}: LeaderboardProps) {
  
  // Calculate milestone percentages for Level upgrade
  const karma = currentUserStats?.karmaPoints || 120;
  const nextMilestone = karma >= 300 ? 500 : karma >= 200 ? 300 : 200;
  const currentLevelFloor = karma >= 300 ? 300 : karma >= 200 ? 200 : 0;
  const levelPercentage = Math.min(100, Math.round(((karma - currentLevelFloor) / (nextMilestone - currentLevelFloor)) * 100));

  return (
    <div className="space-y-6" id="leaderboard-tab-panel">
      {/* Current User Civic Status HUD */}
      {currentUserStats && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/40 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-5 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl shadow-xs">
                🛡️
              </div>
              <div>
                <span className="text-[9px] font-sans font-bold tracking-wider text-indigo-600 uppercase block">Local Guardian Profile</span>
                <h4 className="text-base font-extrabold text-slate-800">{currentUserStats.name}</h4>
              </div>
            </div>

            <div className="flex items-baseline gap-2 bg-indigo-50 px-3.5 py-1.5 rounded-2xl border border-indigo-100">
              <span className="text-indigo-500 font-sans text-xs font-bold">Karma:</span>
              <span className="text-xl font-extrabold text-indigo-600 font-mono">{currentUserStats.karmaPoints}</span>
              <span className="text-indigo-400 text-xs font-sans font-bold">pts</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Level progression meter */}
            <div className="space-y-2 col-span-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-bold">Rank Title</span>
                <span className="font-extrabold text-slate-800">{currentUserStats.level}</span>
              </div>
              <div className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl p-3 flex flex-col justify-between h-[80px]">
                <div className="flex justify-between text-[10px] font-sans font-bold text-slate-400">
                  <span>Level Milestone</span>
                  <span>{karma} / {nextMilestone} XP</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
                  <div 
                    className="bg-indigo-600 h-full transition-all duration-1000"
                    style={{ width: `${levelPercentage}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 mt-1 block">
                  Earn {nextMilestone - karma} more points to reach next rank.
                </span>
              </div>
            </div>

            {/* Statistics counts */}
            <div className="space-y-2 col-span-1">
              <span className="text-slate-500 text-xs font-bold block">My Civic Stats</span>
              <div className="grid grid-cols-2 gap-2 text-center font-sans">
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-2.5">
                  <span className="block text-[9px] text-slate-400 uppercase font-extrabold">Reports Filed</span>
                  <span className="text-base font-extrabold text-slate-800 mt-1 block">{currentUserStats.reportsCount}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-2.5">
                  <span className="block text-[9px] text-slate-400 uppercase font-extrabold">Verifications</span>
                  <span className="text-base font-extrabold text-slate-800 mt-1 block">{currentUserStats.verificationsCount}</span>
                </div>
              </div>
            </div>

            {/* Earned Badges block */}
            <div className="space-y-2 col-span-1">
              <span className="text-slate-500 text-xs font-bold block">My Badges</span>
              <div className="flex flex-wrap gap-1.5">
                {currentUserStats.badges.map((badgeName) => {
                  const b = BADGE_DETAILS[badgeName] || { icon: "🏅", bg: "bg-slate-100", border: "border-slate-200", text: "text-slate-600", desc: "Awarded badge for active community participation." };
                  return (
                    <div
                      key={badgeName}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[10px] font-bold transition cursor-help ${b.bg} ${b.border} ${b.text}`}
                      title={b.desc}
                    >
                      <span>{b.icon}</span>
                      <span>{badgeName}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Primary Community Leaderboard Rankings Grid */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
              <Trophy className="w-5 h-5 text-amber-500" /> Metroville Helpful Leaderboard
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Top performing residents and volunteers graded by civic engagement points.</p>
          </div>
          <span className="text-[10px] font-sans font-bold text-slate-400 uppercase">LIVE RANKINGS</span>
        </div>

        {/* Leaderboard Table rows */}
        <div className="space-y-2.5">
          {leaderboard.map((resident, index) => {
            const rank = index + 1;
            const isMe = resident.isCurrentUser;
            
            return (
              <div
                key={resident.userId}
                className={`flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all duration-200 ${
                  isMe
                    ? "bg-indigo-50 border-indigo-200 shadow-sm"
                    : "bg-slate-50/50 border-slate-100/60 hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                {/* Name, Rank, and Avatar */}
                <div className="flex items-center gap-3">
                  {/* Rank Badge */}
                  <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
                    rank === 1
                      ? "bg-amber-400 text-slate-900 shadow-sm"
                      : rank === 2
                      ? "bg-slate-200 text-slate-800 shadow-sm"
                      : rank === 3
                      ? "bg-amber-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-500 border border-slate-200/60"
                  }`}>
                    {rank}
                  </div>
                  
                  {/* Avatar fallback */}
                  <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 text-sm shadow-xs">
                    {resident.name === "Sarah Jenkins" ? "👩‍⚕️" : resident.name === "Marcus Vance" ? "👨‍🔧" : resident.name === "Alan Forrester" ? "👨‍🌾" : resident.name === "Robert Chen" ? "👨‍💻" : "🛡️"}
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-800">{resident.name}</span>
                      {isMe && (
                        <span className="text-[8px] font-sans font-bold bg-indigo-100 text-indigo-700 border border-indigo-200 rounded px-1.5 py-0.5 shadow-xs">YOU</span>
                      )}
                    </div>
                    <span className="text-[10px] font-sans font-semibold text-slate-400">{resident.level}</span>
                  </div>
                </div>

                {/* Badges and statistics alignment */}
                <div className="flex flex-wrap items-center gap-2 md:gap-5 self-end md:self-auto">
                  <div className="flex gap-1">
                    {resident.badges.slice(0, 3).map((badge) => {
                      const details = BADGE_DETAILS[badge] || { icon: "🏅" };
                      return (
                        <span 
                          key={badge} 
                          className="w-5.5 h-5.5 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs shadow-xs" 
                          title={`${badge}: ${BADGE_DETAILS[badge]?.desc || ""}`}
                        >
                          {details.icon}
                        </span>
                      );
                    })}
                    {resident.badges.length > 3 && (
                      <span className="text-[9px] font-sans text-slate-400 self-center font-bold">+{resident.badges.length - 3} more</span>
                    )}
                  </div>

                  <div className="text-right font-sans shrink-0">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">Karma Score</span>
                    <span className="text-sm font-extrabold text-slate-800">{resident.karmaPoints} pts</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
