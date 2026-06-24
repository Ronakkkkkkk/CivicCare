import React, { useState } from "react";
import { 
  X, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  MessageSquare, 
  User, 
  Send, 
  ShieldAlert, 
  Wrench, 
  Compass, 
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Play
} from "lucide-react";
import { Issue } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface IssueDetailsModalProps {
  issue: Issue | null;
  onClose: () => void;
  onVerify: (id: string) => void;
  onVolunteer: (id: string) => void;
  onAddComment: (id: string, text: string) => void;
  onSimulateStatus: (id: string) => void;
}

export default function IssueDetailsModal({
  issue,
  onClose,
  onVerify,
  onVolunteer,
  onAddComment,
  onSimulateStatus
}: IssueDetailsModalProps) {
  const [commentText, setCommentText] = useState("");

  if (!issue) return null;

  // Map category to styles
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "Roads & Sidewalks": return { border: "border-rose-500/25", bg: "bg-rose-500/5", text: "text-rose-400", hex: "#f43f5e" };
      case "Water & Sanitation": return { border: "border-sky-500/25", bg: "bg-sky-500/5", text: "text-sky-400", hex: "#0ea5e9" };
      case "Power & Lighting": return { border: "border-amber-500/25", bg: "bg-amber-500/5", text: "text-amber-400", hex: "#f59e0b" };
      case "Trash & Environment": return { border: "border-emerald-500/25", bg: "bg-emerald-500/5", text: "text-emerald-400", hex: "#10b981" };
      default: return { border: "border-violet-500/25", bg: "bg-violet-500/5", text: "text-violet-400", hex: "#8b5cf6" };
    }
  };

  const theme = getCategoryTheme(issue.category);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim() === "") return;
    onAddComment(issue.id, commentText);
    setCommentText("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto" id="issue-details-modal">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-auto md:h-[650px] relative font-sans"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 rounded-full p-1.5 text-slate-400 hover:text-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Photo proof, AI HUD and Status Logs */}
        <div className="w-full md:w-[45%] bg-slate-950 border-r border-slate-800 p-5 flex flex-col justify-between overflow-y-auto h-full space-y-5">
          <div className="space-y-4">
            {/* Visual Evidence Photo */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block">Visual Evidence Evidence</span>
              {issue.imageUrl ? (
                <div 
                  className="w-full h-44 rounded-xl border border-slate-800 overflow-hidden relative"
                  style={{ backgroundImage: `url(${issue.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }}
                >
                  <div className="absolute bottom-2.5 left-2.5 bg-slate-950/90 border border-slate-800 rounded px-2 py-0.5 font-mono text-[9px] text-slate-400">
                    INCIDENT REF: #{issue.id}
                  </div>
                </div>
              ) : (
                <div className="w-full h-44 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center text-slate-600 gap-1 font-mono text-xs">
                  <span>📷</span>
                  <span>No physical photo uploaded</span>
                </div>
              )}
            </div>

            {/* AI analysis report */}
            {issue.aiAnalysis && (
              <div className="bg-slate-900/40 border border-indigo-900/30 rounded-xl p-4 space-y-2.5">
                <span className="font-mono text-[9px] uppercase text-indigo-400 font-bold tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Gemini AI Extraction
                </span>
                
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded border border-slate-850">
                    <span className="text-slate-500 block">COST EST:</span>
                    <strong className="text-emerald-400">{issue.aiAnalysis.estimatedCost}</strong>
                  </div>
                  <div className="bg-slate-950 px-2.5 py-1.5 rounded border border-slate-850">
                    <span className="text-slate-500 block">HAZARD SCORE:</span>
                    <strong className="text-indigo-300">{issue.aiAnalysis.priorityScore} / 100</strong>
                  </div>
                </div>

                <div className="text-[10px] leading-relaxed text-slate-300">
                  <span className="text-slate-500 uppercase font-mono block">Civic Savings Indicator:</span>
                  <p className="mt-0.5">{issue.aiAnalysis.impactMetrics}</p>
                </div>
                
                <div className="text-[10px] leading-relaxed text-slate-300 border-t border-slate-800/80 pt-2">
                  <span className="text-slate-500 uppercase font-mono block">Repair Directives:</span>
                  <p className="text-cyan-400 font-medium mt-0.5">{issue.aiAnalysis.recommendedAction}</p>
                </div>
              </div>
            )}
          </div>

          {/* Verification Stats & Volunteers Footer */}
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-850 space-y-2 text-xs font-sans">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total upvotes</span>
              <strong className="text-slate-200 font-mono">{issue.upvotes} validations</strong>
            </div>
            <div className="flex justify-between items-center border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Enlisted volunteers</span>
              <strong className="text-slate-200">
                {issue.volunteers.length > 0 ? issue.volunteers.join(", ") : "None registered"}
              </strong>
            </div>
          </div>
        </div>

        {/* Right Side: Timeline progression, Actions and Comments */}
        <div className="w-full md:w-[55%] flex flex-col justify-between h-full p-6 space-y-5 overflow-y-auto">
          {/* Header titles */}
          <div>
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded ${theme.bg} ${theme.text} border ${theme.border}`}>
                {issue.category}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                issue.status === "resolved" 
                  ? "bg-emerald-500/20 text-emerald-400" 
                  : issue.status === "dispatched" 
                  ? "bg-sky-500/20 text-sky-400" 
                  : "bg-slate-500/20 text-slate-300"
              }`}>
                {issue.status}
              </span>
            </div>
            
            <h3 className="text-lg font-extrabold text-slate-100 mt-1">{issue.title}</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{issue.description}</p>
            
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 mt-2.5">
              <User className="w-3 h-3 text-slate-400" />
              <span>Reported by <strong>{issue.reportedBy}</strong></span>
              <span>•</span>
              <span>{new Date(issue.reportedAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Real-time Status Dispatcher Simulator HUD */}
          <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] uppercase text-indigo-400 font-bold tracking-wider flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5" /> Municipal Coordinator Simulator
              </span>
              {issue.status !== "resolved" && (
                <button
                  type="button"
                  onClick={() => onSimulateStatus(issue.id)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[9px] font-semibold uppercase px-2.5 py-1 rounded transition flex items-center gap-1 cursor-play"
                >
                  <Play className="w-2.5 h-2.5 fill-current" /> Progress Status
                </button>
              )}
            </div>

            {/* Simulated timeline tracking logs */}
            <div className="space-y-2 border-l border-slate-800 pl-4 py-1 ml-2 text-[11px] font-sans">
              {issue.history.map((log, idx) => (
                <div key={idx} className="relative">
                  {/* Indicator bullet */}
                  <span className={`absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
                    log.status === "resolved" 
                      ? "bg-emerald-500" 
                      : log.status === "dispatched" 
                      ? "bg-sky-500" 
                      : log.status === "verified" 
                      ? "bg-emerald-400" 
                      : "bg-slate-500"
                  }`} />
                  <span className="text-[9px] font-mono text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <p className="text-slate-300 leading-normal mt-0.5 font-medium">{log.description}</p>
                </div>
              ))}
            </div>

            {issue.resolutionCrew && (
              <div className="bg-slate-900 border border-slate-850 p-2 rounded text-[10px] text-slate-400 font-mono">
                🚀 <span className="text-slate-500 uppercase">Dispatch Unit:</span> <span className="text-slate-200">{issue.resolutionCrew}</span>
              </div>
            )}
          </div>

          {/* Social Interactions Upvote and Volunteer buttons */}
          <div className="flex gap-2 border-t border-slate-850 pt-4">
            <button
              onClick={() => onVerify(issue.id)}
              disabled={issue.userUpvoted}
              className={`flex-1 font-bold text-xs rounded-xl py-2.5 border transition text-center flex items-center justify-center gap-1.5 ${
                issue.userUpvoted
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 cursor-not-allowed"
                  : "bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200"
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {issue.userUpvoted ? "Community Verified" : "Verify / Support Hazard"}
            </button>
            <button
              onClick={() => onVolunteer(issue.id)}
              className={`flex-1 font-bold text-xs rounded-xl py-2.5 border transition text-center flex items-center justify-center gap-1.5 ${
                issue.userVolunteered
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200 hover:border-slate-700"
              }`}
            >
              <Wrench className="w-4 h-4" />
              {issue.userVolunteered ? "Signed up to Volunteer" : "Volunteer to Clean up"}
            </button>
          </div>

          {/* Comments and neighbor feeds section */}
          <div className="border-t border-slate-850 pt-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3 max-h-36 overflow-y-auto mb-3 text-xs pr-1">
              <span className="font-mono text-[9px] uppercase text-slate-500 block">Neighbor Conversation Feed</span>
              {issue.comments.length === 0 ? (
                <div className="text-slate-500 italic text-[11px] py-2 text-center">
                  No neighbor commentary left on this log yet. Add one below!
                </div>
              ) : (
                <div className="space-y-2">
                  {issue.comments.map((c) => (
                    <div key={c.id} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
                      <div className="flex justify-between font-mono text-[10px] text-slate-500 mb-0.5">
                        <strong className="text-slate-300 font-semibold">{c.author}</strong>
                        <span>{new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-slate-400 font-sans leading-normal">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comment form */}
            <form onSubmit={handlePostComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Post commentary or safety updates on this site..."
                className="flex-1 bg-slate-950 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 text-slate-200 text-xs rounded-xl px-3.5 py-2 outline-none font-sans"
              />
              <button
                type="submit"
                disabled={commentText.trim() === ""}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white p-2 rounded-xl transition flex items-center justify-center shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
