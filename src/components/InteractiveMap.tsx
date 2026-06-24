import React, { useState } from "react";
import { AlertCircle, Navigation } from "lucide-react";
import { Issue } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface InteractiveMapProps {
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (issue: Issue) => void;
  onSelectCoordinates: (lat: number, lng: number) => void;
  activeCategoryFilter: string;
  activeStatusFilter: string;
  placementPin: { lat: number; lng: number } | null;
}

export default function InteractiveMap({
  issues,
  selectedIssueId,
  onSelectIssue,
  onSelectCoordinates,
  activeCategoryFilter,
  activeStatusFilter,
  placementPin
}: InteractiveMapProps) {
  const [hoveredIssue, setHoveredIssue] = useState<Issue | null>(null);

  // Filter issues based on selections
  const filteredIssues = issues.filter(issue => {
    const categoryMatches = activeCategoryFilter === "All" || issue.category === activeCategoryFilter;
    const statusMatches = activeStatusFilter === "All" || issue.status === activeStatusFilter;
    return categoryMatches && statusMatches;
  });

  // Map category to aesthetic color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Roads & Sidewalks": return { bg: "bg-rose-500", border: "border-rose-400", text: "text-rose-600", hex: "#f43f5e" };
      case "Water & Sanitation": return { bg: "bg-sky-500", border: "border-sky-400", text: "text-sky-600", hex: "#0ea5e9" };
      case "Power & Lighting": return { bg: "bg-amber-500", border: "border-amber-400", text: "text-amber-600", hex: "#f59e0b" };
      case "Trash & Environment": return { bg: "bg-emerald-500", border: "border-emerald-400", text: "text-emerald-600", hex: "#10b981" };
      case "Public Space": return { bg: "bg-violet-500", border: "border-violet-400", text: "text-violet-600", hex: "#8b5cf6" };
      default: return { bg: "bg-slate-500", border: "border-slate-400", text: "text-slate-600", hex: "#64748b" };
    }
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate percentages
    const lngPercent = Math.round((x / rect.width) * 100);
    const latPercent = Math.round((y / rect.height) * 100);
    
    onSelectCoordinates(latPercent, lngPercent);
  };

  return (
    <div className="relative bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm h-[520px] select-none" id="civic-care-map">
      {/* Map Header HUD Overlay */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl px-3.5 py-2 flex items-center gap-2.5 shadow-sm">
        <Navigation className="w-4 h-4 text-indigo-500 animate-pulse" />
        <span className="font-sans text-xs text-slate-800 font-bold uppercase tracking-wider">
          HUD Area: Metroville West
        </span>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-sans text-[10px] text-emerald-600 uppercase font-bold">GPS Connected</span>
      </div>

      <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-3 shadow-sm font-sans text-[10px] text-slate-600 font-bold">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block shadow-xs" /> Roads
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-sky-500 inline-block shadow-xs" /> Water
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block shadow-xs" /> Power
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block shadow-xs" /> Trash
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-violet-500 inline-block shadow-xs" /> Public
        </span>
      </div>

      {/* SVG Vector Map Canvas */}
      <svg
        className="w-full h-full cursor-crosshair bg-[#f8fafc]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        onClick={handleMapClick}
        id="vector-map-canvas"
      >
        {/* Fine grid lines */}
        <defs>
          <pattern id="mapGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e2e8f0" strokeWidth="0.2" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#mapGrid)" />

        {/* Parks & Green zones */}
        <rect x="5" y="10" width="20" height="30" rx="3" fill="#f0fdf4" fillOpacity="0.8" stroke="#bbf7d0" strokeWidth="0.35" strokeDasharray="1,1" />
        <text x="15" y="25" fill="#16a34a" fontSize="2.5" fontWeight="extrabold" opacity="0.6" textAnchor="middle" className="font-sans pointer-events-none tracking-widest uppercase">Sunny Meadows Park</text>

        <rect x="65" y="55" width="28" height="35" rx="3" fill="#f0fdf4" fillOpacity="0.8" stroke="#bbf7d0" strokeWidth="0.35" strokeDasharray="1,1" />
        <text x="79" y="72" fill="#16a34a" fontSize="2.5" fontWeight="extrabold" opacity="0.6" textAnchor="middle" className="font-sans pointer-events-none tracking-widest uppercase">Municipal Woodlands</text>

        {/* Streams and Creeks */}
        <path d="M 0,25 Q 25,40 50,20 T 100,30" fill="none" stroke="#bae6fd" strokeWidth="1.5" strokeOpacity="0.8" />
        <text x="45" y="15" fill="#0284c7" fontSize="2" fontWeight="extrabold" opacity="0.6" className="font-sans pointer-events-none italic">Meadow Creek</text>

        {/* Primary Main Roads */}
        {/* Main Street - horizontal */}
        <line x1="0" y1="50" x2="100" y2="50" stroke="#e2e8f0" strokeWidth="2.5" strokeOpacity="0.9" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="#cbd5e1" strokeWidth="0.3" strokeDasharray="1,1" strokeOpacity="1" />
        <text x="50" y="47" fill="#64748b" fontSize="2" fontWeight="extrabold" opacity="0.7" textAnchor="middle" className="font-sans pointer-events-none tracking-wider uppercase">Grand Boulevard</text>

        {/* Oak Street - diagonal */}
        <line x1="10" y1="0" x2="90" y2="100" stroke="#e2e8f0" strokeWidth="2.2" strokeOpacity="0.9" />
        <line x1="10" y1="0" x2="90" y2="100" stroke="#cbd5e1" strokeWidth="0.2" strokeDasharray="1,1" strokeOpacity="1" />
        <text x="35" y="40" fill="#64748b" fontSize="2" fontWeight="extrabold" opacity="0.7" textAnchor="middle" transform="rotate(50 35 40)" className="font-sans pointer-events-none tracking-wider uppercase">Oak Street</text>

        {/* 5th Avenue - vertical */}
        <line x1="45" y1="0" x2="45" y2="100" stroke="#e2e8f0" strokeWidth="2" strokeOpacity="0.9" />
        <line x1="45" y1="0" x2="45" y2="100" stroke="#cbd5e1" strokeWidth="0.2" strokeDasharray="1,1" strokeOpacity="1" />
        <text x="42" y="80" fill="#64748b" fontSize="2" fontWeight="extrabold" opacity="0.7" textAnchor="middle" transform="rotate(-90 42 80)" className="font-sans pointer-events-none tracking-wider uppercase">5th Avenue</text>

        {/* Secondary Paths / Alleys */}
        <line x1="10" y1="80" x2="90" y2="80" stroke="#cbd5e1" strokeWidth="1.2" strokeOpacity="0.6" strokeDasharray="1,0.5" />
        <text x="50" y="83" fill="#94a3b8" fontSize="1.8" opacity="0.7" textAnchor="middle" className="font-sans pointer-events-none uppercase">Pine Wood Alley</text>

        {/* Neighborhood Zone Labels */}
        <text x="25" y="85" fill="#94a3b8" fontSize="2.5" fontWeight="extrabold" opacity="0.6" className="font-sans pointer-events-none uppercase tracking-widest">Zone A (Residential)</text>
        <text x="80" y="20" fill="#94a3b8" fontSize="2.5" fontWeight="extrabold" opacity="0.6" className="font-sans pointer-events-none uppercase tracking-widest">Zone B (Commercial)</text>

        {/* Active Issue Interactive Markers */}
        {filteredIssues.map((issue) => {
          const colors = getCategoryColor(issue.category);
          const isSelected = selectedIssueId === issue.id;
          const isHovered = hoveredIssue?.id === issue.id;
          
          return (
            <g
              key={issue.id}
              className="cursor-pointer transition-all duration-300"
              onMouseEnter={() => setHoveredIssue(issue)}
              onMouseLeave={() => setHoveredIssue(null)}
              onClick={(e) => {
                e.stopPropagation(); // Prevent map coordinate trigger
                onSelectIssue(issue);
              }}
            >
              {/* Outer pulsing ring for critical/high issues */}
              {(issue.severity === "critical" || issue.severity === "high") && issue.status !== "resolved" && (
                <circle
                  cx={issue.lng}
                  cy={issue.lat}
                  r={isSelected ? "4.5" : "3.5"}
                  fill="none"
                  stroke={colors.hex}
                  strokeWidth="0.4"
                  opacity="0.8"
                >
                  <animate
                    attributeName="r"
                    values={isSelected ? "4.5;7.5;4.5" : "3.5;6;3.5"}
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.8;0;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* Status color-coded outer marker ring */}
              <circle
                cx={issue.lng}
                cy={issue.lat}
                r={isSelected ? "3" : isHovered ? "2.6" : "2"}
                fill={issue.status === "resolved" ? "#10b981" : colors.hex}
                fillOpacity={issue.status === "resolved" ? "0.4" : "0.85"}
                stroke="#ffffff"
                strokeWidth="0.4"
                className="transition-all duration-200 shadow-sm"
              />

              {/* Small status indicator inside dot */}
              <circle
                cx={issue.lng}
                cy={issue.lat}
                r="0.8"
                fill={
                  issue.status === "resolved"
                    ? "#ffffff"
                    : issue.status === "dispatched"
                    ? "#38bdf8"
                    : issue.status === "verified"
                    ? "#34d399"
                    : "#ffffff"
                }
              />
            </g>
          );
        })}

        {/* Temporary placement pin when drafting a report */}
        {placementPin && (
          <g className="animate-bounce">
            <circle
              cx={placementPin.lng}
              cy={placementPin.lat}
              r="4"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="0.5"
              className="animate-pulse"
            />
            {/* Marker shape */}
            <path
              d={`M ${placementPin.lng} ${placementPin.lat} C ${placementPin.lng - 2.5} ${placementPin.lat - 6} ${placementPin.lng + 2.5} ${placementPin.lat - 6} ${placementPin.lng} ${placementPin.lat} Z`}
              fill="#06b6d4"
              stroke="#ffffff"
              strokeWidth="0.4"
              className="shadow-sm"
            />
            <circle
              cx={placementPin.lng}
              cy={placementPin.lat - 4.2}
              r="1"
              fill="#ffffff"
            />
          </g>
        )}
      </svg>

      {/* Floating Hover Context Card */}
      <AnimatePresence>
        {hoveredIssue && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-4 left-4 z-20 w-72 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 shadow-lg pointer-events-none font-sans"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className={`text-[9px] font-sans font-bold tracking-wider uppercase px-2 py-0.5 rounded border ${
                hoveredIssue.severity === "critical"
                  ? "bg-rose-50 text-rose-600 border-rose-100"
                  : hoveredIssue.severity === "high"
                  ? "bg-amber-50 text-amber-600 border border-amber-100"
                  : "bg-blue-50 text-blue-600 border border-blue-100"
              }`}>
                {hoveredIssue.severity} priority
              </span>
              <span className={`text-[9px] font-sans font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                hoveredIssue.status === "resolved"
                  ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                  : hoveredIssue.status === "dispatched"
                  ? "bg-sky-50 border-sky-100 text-sky-600"
                  : "bg-slate-50 border-slate-100 text-slate-500"
              }`}>
                {hoveredIssue.status}
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-850 truncate mb-1">
              {hoveredIssue.title}
            </h4>
            <p className="text-xs text-slate-500 line-clamp-2 mb-2 leading-relaxed">
              {hoveredIssue.description}
            </p>
            <div className="flex justify-between items-center text-[10px] font-sans text-slate-400 border-t border-slate-100 pt-2 font-bold">
              <span>{hoveredIssue.category}</span>
              <span className="flex items-center gap-0.5 text-slate-500">
                <AlertCircle className="w-3.5 h-3.5 text-indigo-500" /> {hoveredIssue.upvotes} validations
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Hint / Instruction Overlay footer */}
      <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-xl px-3 py-1.5 pointer-events-none text-[9px] font-sans text-slate-500 font-bold tracking-wider shadow-sm">
        TAP ANYWHERE TO PIN LOCATION & REPORT NEW HAZARD
      </div>
    </div>
  );
}
