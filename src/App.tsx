import React, { useState, useEffect } from "react";
import { 
  Heart, 
  MapPin, 
  ShieldCheck, 
  Sparkles, 
  Flame, 
  Award, 
  Trophy, 
  BrainCircuit, 
  Compass, 
  RotateCcw,
  Wrench,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Users
} from "lucide-react";
import { Issue, LeaderboardEntry, PredictiveInsight } from "./types";
import InteractiveMap from "./components/InteractiveMap";
import ImpactDashboard from "./components/ImpactDashboard";
import ReportIssueForm from "./components/ReportIssueForm";
import Leaderboard from "./components/Leaderboard";
import IssueDetailsModal from "./components/IssueDetailsModal";
import Auth from "./components/Auth";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  seedDatabaseIfEmpty, 
  subscribeIssues, 
  subscribeLeaderboard, 
  createIssueInFirestore, 
  upvoteIssueInFirestore, 
  commentIssueInFirestore, 
  volunteerIssueInFirestore, 
  simulateStatusInFirestore, 
  resetDatabaseInFirestore 
} from "./utils/firebaseSync";

function MainApp() {
  const { user, userStats, logout, updateKarma } = useAuth();

  // Navigation
  const [activeTab, setActiveTab] = useState<"dashboard" | "map" | "report" | "leaderboard">("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Database States
  const [rawIssues, setRawIssues] = useState<Issue[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);

  // Selection Filters
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("All");
  const [activeStatusFilter, setActiveStatusFilter] = useState("All");

  // Loadings
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Status notifications
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Sync with Firestore on mount/user change
  useEffect(() => {
    if (!user) return;

    // Run database seeder first to populate default elements
    seedDatabaseIfEmpty();

    // Subscribe to issues
    const unsubscribeIssues = subscribeIssues((syncedIssues) => {
      setRawIssues(syncedIssues);
      setLoadingIssues(false);
    });

    // Subscribe to leaderboard
    const unsubscribeLeaderboard = subscribeLeaderboard((syncedLeaderboard) => {
      setLeaderboard(syncedLeaderboard);
    });

    return () => {
      unsubscribeIssues();
      unsubscribeLeaderboard();
    };
  }, [user]);

  // Fetch AI insights from server proxy (uses in-memory synced context)
  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const res = await fetch("/api/insights");
      const data = await res.json();
      setInsights(data);
    } catch (err) {
      console.error("Error loading predictive forecasts:", err);
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchInsights();
    }
  }, [user]); // Only fetch on mount or user sign-in to prevent rate limit issues

  // Compute computed issues adding custom userUpvoted & userVolunteered attributes
  const issues = rawIssues.map(issue => {
    // If the Firestore document doesn't have an upvotedBy array, default to empty
    const upvotedBy = (issue as any).upvotedBy || [];
    return {
      ...issue,
      userUpvoted: upvotedBy.includes(user?.uid) || false,
      userVolunteered: issue.volunteers?.includes(userStats?.name || "") || false
    };
  });

  // Get selected issue live sync updates
  const activeSelectedIssue = selectedIssue 
    ? issues.find(i => i.id === selectedIssue.id) || null 
    : null;

  // Show a notification banner
  const triggerNotification = (message: string) => {
    setShowNotification(message);
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  // REST actions
  const handleMapPinSelected = (lat: number, lng: number) => {
    setSelectedCoords({ lat, lng });
    setActiveTab("report"); // Automatically switch to Report form when coordinate clicked!
    triggerNotification(`GPS coordinate lat:${lat}%, lng:${lng}% pinned! Complete form below.`);
  };

  const handleCreateIssue = async (issueData: any) => {
    if (!user || !userStats) return;
    try {
      const newIssueId = "issue_" + Math.random().toString(36).substring(2, 11);
      const newIssueObj = {
        id: newIssueId,
        title: issueData.title,
        description: issueData.description,
        category: issueData.category,
        severity: issueData.severity || "medium",
        status: "reported" as const,
        lat: Number(issueData.lat) || Math.floor(Math.random() * 80) + 10,
        lng: Number(issueData.lng) || Math.floor(Math.random() * 80) + 10,
        reportedBy: userStats.name,
        reportedAt: new Date().toISOString(),
        imageUrl: issueData.imageUrl || undefined,
        volunteers: [],
        aiAnalysis: issueData.aiAnalysis || null
      };

      await createIssueInFirestore(newIssueObj);
      await updateKarma(50, true, false, false); // Award +50 points for filing reports!
      
      triggerNotification(`🎉 Report "${issueData.title}" filed! Awarded +50 Karma Points.`);
      setSelectedCoords(null);
      setActiveTab("dashboard");
    } catch (err) {
      console.error("Error creating issue:", err);
    }
  };

  const handleVerifyIssue = async (id: string) => {
    if (!user || !userStats) return;
    try {
      await upvoteIssueInFirestore(id, user.uid, userStats.name);
      await updateKarma(15, false, true, false); // Award +15 points for verifying!
      triggerNotification(`✅ Support logged. Meeting community threshold! +15 Karma points.`);
    } catch (err) {
      console.error("Error verifying issue:", err);
    }
  };

  const handleVolunteerIssue = async (id: string) => {
    if (!user || !userStats) return;
    try {
      const isAdded = await volunteerIssueInFirestore(id, user.uid, userStats.name);
      if (isAdded) {
        await updateKarma(40, false, false, true); // Award +40 points for volunteering
        triggerNotification(`💪 Enlisted! Enrolled on regional cleanup roster. +40 Karma points.`);
      } else {
        await updateKarma(-40, false, false, false); // Deduct if removing
        triggerNotification(`Removed from volunteer roster.`);
      }
    } catch (err) {
      console.error("Error volunteering for issue:", err);
    }
  };

  const handleAddComment = async (id: string, text: string) => {
    if (!user || !userStats) return;
    try {
      await commentIssueInFirestore(id, userStats.name, text);
      await updateKarma(5, false, false, false); // +5 Karma points for community engagement!
      triggerNotification(`💬 Commentary posted! +5 Karma points.`);
    } catch (err) {
      console.error("Error posting comment:", err);
    }
  };

  const handleSimulateStatus = async (id: string) => {
    try {
      const nextStatus = await simulateStatusInFirestore(id);
      if (nextStatus) {
        triggerNotification(`⚡ Simulator dispatch: Moved to status "${nextStatus}"`);
      }
    } catch (err) {
      console.error("Error simulating status:", err);
    }
  };

  const handleResetDatabase = async () => {
    try {
      await resetDatabaseInFirestore();
      triggerNotification("♻️ Database reset to original high-fidelity records.");
    } catch (err) {
      console.error("Error resetting database:", err);
    }
  };

  const handleSelectIssueFromList = (issue: Issue) => {
    setSelectedIssue(issue);
  };

  // Auth Guard
  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-full flex flex-col justify-between text-slate-800 font-sans selection:bg-indigo-500 selection:text-white pb-10" id="application-container">
      
      {/* Top Notification Banner */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-white border border-indigo-100 text-indigo-700 font-sans text-xs font-semibold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span>{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation HUD Header */}
      <header className="bg-white/95 border-b border-slate-200/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 border border-indigo-500 flex items-center justify-center text-lg shadow-sm">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-extrabold text-slate-900 tracking-tight font-sans">
                  CivicCare
                </h1>
                <span className="text-[9px] font-mono bg-indigo-50 text-indigo-600 border border-indigo-100 px-1.5 py-0.5 rounded leading-none font-bold">V3.0</span>
              </div>
              <p className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">Hyperlocal Problem Solver</p>
            </div>
          </div>

          {/* Desktop HUD tabs */}
          <nav className="hidden md:flex bg-slate-100/80 border border-slate-200/60 rounded-2xl p-1" id="desktop-hud-navigation">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-xl transition-all duration-200 ${
                activeTab === "dashboard" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/30 font-bold" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
              }`}
            >
              Dashboard & Predict
            </button>
            <button
              onClick={() => setActiveTab("map")}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-xl transition-all duration-200 relative ${
                activeTab === "map" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/30 font-bold" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
              }`}
            >
              Interactive Map
              {issues.filter(i => i.status !== "resolved").length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("report")}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-xl transition-all duration-200 relative ${
                activeTab === "report" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/30 font-bold" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
              }`}
            >
              File Hazard Report
              {selectedCoords && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-500 border-2 border-white animate-ping" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`text-xs font-sans font-medium px-4 py-2 rounded-xl transition-all duration-200 ${
                activeTab === "leaderboard" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/30 font-bold" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
              }`}
            >
              Gamified Rankings
            </button>
          </nav>

          {/* Profile Quick Stats HUD */}
          {userStats && (
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <div className="bg-slate-100/60 border border-slate-200/40 rounded-2xl px-4 py-1.5 flex items-center gap-3">
                <div className="text-right font-sans">
                  <span className="text-[8px] text-slate-400 uppercase block leading-none font-bold">{userStats.name}</span>
                  <span className="text-xs font-extrabold text-indigo-600">{userStats.karmaPoints} Karma ({userStats.level})</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-sm shadow-sm select-none">
                  🛡️
                </div>
              </div>

              {/* Sign out button */}
              <button
                onClick={logout}
                title="Sign Out"
                className="p-2.5 hover:bg-slate-100 border border-slate-200/60 hover:border-slate-300 rounded-xl text-slate-500 hover:text-rose-600 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Mobile hamburger menu button */}
          <div className="md:hidden flex items-center gap-2">
            {userStats && (
              <button
                onClick={logout}
                className="p-2 text-slate-500 hover:text-rose-600"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-500 hover:text-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2 overflow-hidden"
              id="mobile-navigation-drawer"
            >
              {userStats && (
                <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between mb-2">
                  <div>
                    <h5 className="text-xs font-extrabold text-slate-800">{userStats.name}</h5>
                    <p className="text-[10px] text-indigo-600 font-medium font-mono">{userStats.karmaPoints} Points • {userStats.level}</p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs">🛡️</span>
                </div>
              )}
              <button
                onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
                className={`w-full text-left font-sans text-xs p-3 rounded-xl transition ${activeTab === "dashboard" ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-600"}`}
              >
                Dashboard & Predict
              </button>
              <button
                onClick={() => { setActiveTab("map"); setMobileMenuOpen(false); }}
                className={`w-full text-left font-sans text-xs p-3 rounded-xl transition ${activeTab === "map" ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-600"}`}
              >
                Interactive Map
              </button>
              <button
                onClick={() => { setActiveTab("report"); setMobileMenuOpen(false); }}
                className={`w-full text-left font-sans text-xs p-3 rounded-xl transition ${activeTab === "report" ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-600"}`}
              >
                File Hazard Report
              </button>
              <button
                onClick={() => { setActiveTab("leaderboard"); setMobileMenuOpen(false); }}
                className={`w-full text-left font-sans text-xs p-3 rounded-xl transition ${activeTab === "leaderboard" ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-600"}`}
              >
                Gamified Rankings
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main body content stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8" id="application-main-stage">
        
        {/* Render Tab Views */}
        {loadingIssues ? (
          <div className="h-[400px] flex flex-col items-center justify-center gap-3 text-slate-400 font-sans text-sm">
            <span className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
            <span>Synchronizing Metroville physical infrastructure database...</span>
          </div>
        ) : (
          <div className="transition-all duration-300">
            {activeTab === "dashboard" && (
              <ImpactDashboard
                issues={issues}
                insights={insights}
                loadingInsights={loadingInsights}
                onRefreshInsights={fetchInsights}
              />
            )}

            {activeTab === "map" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Custom Vector map (2 columns) */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex flex-wrap gap-2 mb-1 justify-between items-center">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Map Sector Viewport</h3>
                      <p className="text-xs text-slate-500">Interact with active hazards in Sector A and Sector B</p>
                    </div>

                    {/* Filter drop downs */}
                    <div className="flex gap-2">
                      <select
                        value={activeCategoryFilter}
                        onChange={(e) => setActiveCategoryFilter(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-1.5 font-sans outline-none shadow-sm cursor-pointer hover:border-slate-300 transition"
                      >
                        <option value="All">All Categories</option>
                        <option value="Roads & Sidewalks">Roads & Sidewalks</option>
                        <option value="Water & Sanitation">Water & Sanitation</option>
                        <option value="Power & Lighting">Power & Lighting</option>
                        <option value="Trash & Environment">Trash & Environment</option>
                        <option value="Public Space">Public Space</option>
                      </select>

                      <select
                        value={activeStatusFilter}
                        onChange={(e) => setActiveStatusFilter(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-1.5 font-sans outline-none shadow-sm cursor-pointer hover:border-slate-300 transition"
                      >
                        <option value="All">All Statuses</option>
                        <option value="reported">Reported</option>
                        <option value="verified">Verified</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>

                  <InteractiveMap
                    issues={issues}
                    selectedIssueId={activeSelectedIssue?.id || null}
                    onSelectIssue={handleSelectIssueFromList}
                    onSelectCoordinates={handleMapPinSelected}
                    activeCategoryFilter={activeCategoryFilter}
                    activeStatusFilter={activeStatusFilter}
                    placementPin={selectedCoords}
                  />
                </div>

                {/* Map Sidebar: Active Incident Logs */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col justify-between h-[520px] shadow-sm">
                  <div className="space-y-4 overflow-y-auto flex-1 pr-1">
                    <div className="border-b border-slate-100 pb-3">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-rose-500 animate-pulse" /> Active Hazards Catalog
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Click any log item to coordinate crews or verify.</p>
                    </div>

                    <div className="space-y-2.5">
                      {issues
                        .filter(issue => {
                          const categoryMatches = activeCategoryFilter === "All" || issue.category === activeCategoryFilter;
                          const statusMatches = activeStatusFilter === "All" || issue.status === activeStatusFilter;
                          return categoryMatches && statusMatches;
                        })
                        .map((issue) => (
                          <div
                            key={issue.id}
                            onClick={() => handleSelectIssueFromList(issue)}
                            className={`cursor-pointer border text-left p-3 rounded-2xl transition flex flex-col justify-between ${
                              activeSelectedIssue?.id === issue.id 
                                ? "bg-indigo-50/80 border-indigo-200 shadow-sm" 
                                : "bg-slate-50/50 border-slate-100 hover:border-slate-200 hover:bg-slate-50/80"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2 mb-1.5">
                              <span className="text-[10px] font-sans font-medium text-slate-400 truncate max-w-[130px]">
                                {issue.category}
                              </span>
                              <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded leading-none ${
                                issue.status === "resolved"
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                  : issue.status === "dispatched"
                                  ? "bg-sky-50 text-sky-600 border border-sky-100"
                                  : "bg-slate-100 text-slate-600 border border-slate-200"
                              }`}>
                                {issue.status}
                              </span>
                            </div>
                            <h5 className="text-xs font-semibold text-slate-800 truncate">{issue.title}</h5>
                            <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 border-t border-slate-100 mt-2.5 pt-2">
                              <span>Map ref: {issue.lng}E, {issue.lat}N</span>
                              <span className="text-indigo-600 font-bold">✦ {issue.upvotes} verified</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-[10px] text-slate-500 italic mt-3 leading-relaxed">
                    🗺️ Residents tapping map coordinates will be redirected automatically to file schematic reports at that GPS location.
                  </div>
                </div>
              </div>
            )}

            {activeTab === "report" && (
              <div className="max-w-2xl mx-auto">
                <ReportIssueForm
                  selectedCoords={selectedCoords}
                  onSubmitIssue={handleCreateIssue}
                  onClearCoords={() => setSelectedCoords(null)}
                />
              </div>
            )}

            {activeTab === "leaderboard" && (
              <Leaderboard
                leaderboard={leaderboard}
                currentUserStats={userStats}
              />
            )}
          </div>
        )}
      </main>

      {/* Dedicated Floating Incident Inspect Detail Panel */}
      <AnimatePresence>
        {activeSelectedIssue && (
          <IssueDetailsModal
            issue={activeSelectedIssue}
            onClose={() => setSelectedIssue(null)}
            onVerify={handleVerifyIssue}
            onVolunteer={handleVolunteerIssue}
            onAddComment={handleAddComment}
            onSimulateStatus={handleSimulateStatus}
          />
        )}
      </AnimatePresence>

      {/* Global Interactive Simulator Control Room Footer Panel */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 border-t border-slate-200/80 pt-6">
        <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg animate-pulse shrink-0">
              🎛️
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-slate-800">Municipal Simulator Control Room</h4>
                <span className="text-[8px] font-mono bg-indigo-50 text-indigo-600 border border-indigo-100 px-1.5 rounded leading-none font-bold">SYNC: LIVE</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Simulate the physical municipal repair cycle and watch Community Health Score and resource levels recalculate instantly.
              </p>
            </div>
          </div>

          <div className="flex gap-3 shrink-0 w-full md:w-auto justify-end">
            <button
              onClick={handleResetDatabase}
              className="bg-white hover:bg-slate-50 text-rose-600 hover:text-rose-500 font-sans text-xs font-bold border border-slate-200 rounded-xl px-4 py-2.5 transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Simulator Records
            </button>
            <button
              onClick={() => {
                setActiveTab("map");
                triggerNotification("🗺️ Dropped coordinate pins inside Active catalog. Click any catalog record to dispatch crews!");
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl px-5 py-2.5 transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              Open Dispatch Room
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-[10px] text-slate-400 font-sans">
          CivicCare Portal • Municipal Core Service • Designed with Google Gemini 3.5 Flash
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
