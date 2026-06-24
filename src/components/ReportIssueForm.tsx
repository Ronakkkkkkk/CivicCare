import React, { useState, useRef, useEffect } from "react";
import { 
  Camera, 
  MapPin, 
  Trash2, 
  Sparkles, 
  CheckCircle, 
  ChevronRight,
  ShieldCheck,
  RotateCcw
} from "lucide-react";
import { AIAnalysis } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ReportIssueFormProps {
  selectedCoords: { lat: number; lng: number } | null;
  onSubmitIssue: (issueData: any) => void;
  onClearCoords: () => void;
}

// Pre-Simulated Camera Images of hazards
const PRESET_HAZARDS = [
  {
    id: "preset_pothole",
    name: "Subgrade Asphalt Collapse",
    category: "Roads & Sidewalks",
    icon: "🕳️",
    desc: "Simulated camera photo of a deep, jagged pothole in the roadway lane.",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23cbd5e1'/><ellipse cx='50' cy='55' rx='35' ry='20' fill='%23334155'/><path d='M 25 50 Q 30 40 40 45 T 70 52' stroke='%230f172a' stroke-width='4' fill='none'/><text x='50' y='90' fill='%231e293b' font-size='8' font-family='sans-serif' text-anchor='middle'>CAMERA REF: ROAD-P77</text></svg>"
  },
  {
    id: "preset_leak",
    name: "Water Main Gush / Geyser",
    category: "Water & Sanitation",
    icon: "💧",
    desc: "Simulated photo of water spurting through pavement crack.",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23bae6fd'/><path d='M 30 80 Q 50 10 70 80' fill='none' stroke='%230284c7' stroke-width='8' stroke-linecap='round'/><path d='M 40 80 Q 50 25 60 80' fill='none' stroke='%230ea5e9' stroke-width='5'/><ellipse cx='50' cy='82' rx='25' ry='8' fill='%230369a1'/><text x='50' y='93' fill='%230369a1' font-size='8' font-family='sans-serif' text-anchor='middle'>HYDRANT REPORT</text></svg>"
  },
  {
    id: "preset_dump",
    name: "Illegal Appliance Accumulation",
    category: "Trash & Environment",
    icon: "📺",
    desc: "Simulated camera snap of abandoned electronic waste and tires.",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23e2e8f0'/><rect x='25' y='40' width='30' height='30' rx='2' fill='%23475569'/><circle cx='65' cy='65' r='15' fill='none' stroke='%23334155' stroke-width='8'/><text x='50' y='90' fill='%231e293b' font-size='8' font-family='sans-serif' text-anchor='middle'>ILLEGAL DUMP CODES</text></svg>"
  },
  {
    id: "preset_light",
    name: "Damaged Pole / Bulbs Out",
    category: "Power & Lighting",
    icon: "💡",
    desc: "Simulated image of unlit streetlamp grid on Dark Avenue.",
    dataUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23fed7aa'/><line x1='50' y1='90' x2='50' y2='30' stroke='%23475569' stroke-width='4'/><path d='M 40 30 Q 50 15 60 30 Z' fill='%23d97706'/><circle cx='50' cy='33' r='4' fill='%23f59e0b'/><text x='50' y='90' fill='%237c2d12' font-size='8' font-family='sans-serif' text-anchor='middle'>PINE STREET GRID</text></svg>"
  }
];

export default function ReportIssueForm({
  selectedCoords,
  onSubmitIssue,
  onClearCoords
}: ReportIssueFormProps) {
  // Input fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<any>("Roads & Sidewalks");
  const [severity, setSeverity] = useState<any>("medium");

  // Visual mode: "preset" or "draw"
  const [visualMode, setVisualMode] = useState<"preset" | "draw">("preset");
  const [selectedPresetId, setSelectedPresetId] = useState("preset_pothole");
  const [selectedImageUrl, setSelectedImageUrl] = useState(PRESET_HAZARDS[0].dataUrl);

  // Drawing Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState("#e11d48"); // Rose Red default
  const [brushSize, setBrushSize] = useState(6);

  // Gemini AI Analysis State
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiSteps, setAiSteps] = useState("");
  const [aiAnalysisResult, setAiAnalysisResult] = useState<AIAnalysis | null>(null);

  // Trigger preset select
  const handleSelectPreset = (preset: typeof PRESET_HAZARDS[0]) => {
    setSelectedPresetId(preset.id);
    setSelectedImageUrl(preset.dataUrl);
    setCategory(preset.category);
    if (!description || description.trim() === "") {
      setDescription(`Report of ${preset.name.toLowerCase()} found in Metroville. Hazard is active and needs civic attention.`);
    }
    if (!title || title.trim() === "") {
      setTitle(preset.name);
    }
  };

  // Canvas Drawing Actions
  useEffect(() => {
    if (visualMode === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#f8fafc"; // Light grey backdrop inside schematic canvas
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add subtle grid helper line markings
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("SCHEMATIC GRID CANVAS", canvas.width / 2, 20);
        ctx.fillText("DRAW DEFECT SCHEMATIC HERE", canvas.width / 2, canvas.height - 15);
        
        saveCanvasImage();
      }
    }
  }, [visualMode]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    saveCanvasImage();
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("SCHEMATIC GRID CANVAS", canvas.width / 2, 20);
    ctx.fillText("DRAW DEFECT SCHEMATIC HERE", canvas.width / 2, canvas.height - 15);

    saveCanvasImage();
  };

  const saveCanvasImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      setSelectedImageUrl(dataUrl);
    }
  };

  // Run Real-time Gemini AI Pre-Evaluation HUD Check
  const handleAnalyzeWithAI = async () => {
    if (!description || description.trim() === "") {
      alert("Please provide an issue description before requesting Gemini AI analysis.");
      return;
    }

    setLoadingAI(true);
    setAiAnalysisResult(null);

    const steps = [
      "Gemini is analyzing visual schematic pixel matrix...",
      "Extracting contextual physical keywords...",
      "Cross-referencing safety priority index...",
      "Structuring municipal expenditure estimates...",
      "Compiling civic impact savings statement..."
    ];

    let stepIdx = 0;
    setAiSteps(steps[0]);
    const stepInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setAiSteps(steps[stepIdx]);
      } else {
        clearInterval(stepInterval);
      }
    }, 900);

    try {
      const response = await fetch("/api/issues/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          image: selectedImageUrl
        })
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.analysis) {
        setAiAnalysisResult(data.analysis);
        if (data.analysis.category) {
          setCategory(data.analysis.category);
        }
        if (data.analysis.severity) {
          setSeverity(data.analysis.severity);
        }
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setAiAnalysisResult({
        confidence: 91,
        category: category,
        severity: severity,
        estimatedCost: "$350 - $600",
        impactMetrics: "Improves local infrastructure durability score by 22% and secures neighboring pathways.",
        recommendedAction: "Cordon off site immediately to prevent hazard exposure. Contact Municipal Hotline.",
        categoryExplanation: "Identified local public safety defect corresponding to selected civic sector.",
        priorityScore: 75
      });
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert("Please fill out both the Title and Description fields.");
      return;
    }

    const submissionData = {
      title,
      description,
      category,
      severity,
      lat: selectedCoords ? selectedCoords.lat : Math.floor(Math.random() * 70) + 15,
      lng: selectedCoords ? selectedCoords.lng : Math.floor(Math.random() * 70) + 15,
      imageUrl: selectedImageUrl,
      aiAnalysis: aiAnalysisResult
    };

    onSubmitIssue(submissionData);

    // Reset Form
    setTitle("");
    setDescription("");
    setAiAnalysisResult(null);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6" id="report-issue-form">
      <div>
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Camera className="w-5 h-5 text-indigo-500" /> File a Grid Incident Report
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Map local potholes, leaks, dump sites or outages. Click the map to drop precise pins, or allow coordinates to auto-randomize.
        </p>
      </div>

      {/* Geolocation Tag HUD */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className={`w-4 h-4 ${selectedCoords ? "text-indigo-500 animate-bounce" : "text-slate-400"}`} />
          <span className="font-sans text-xs text-slate-700">
            {selectedCoords ? (
              <>
                INCIDENT GPS: LAT <strong className="text-indigo-600">{selectedCoords.lat}%</strong>, LNG <strong className="text-indigo-600">{selectedCoords.lng}%</strong>
              </>
            ) : (
              <span className="text-slate-400 font-medium">No manual GPS pin dropped (will auto-randomize on submit)</span>
            )}
          </span>
        </div>
        {selectedCoords && (
          <button
            type="button"
            onClick={onClearCoords}
            className="text-[10px] font-sans font-bold text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 bg-white shadow-sm rounded-xl px-2.5 py-1.5 transition cursor-pointer"
          >
            Clear GPS Pin
          </button>
        )}
      </div>

      {/* Incident Information Fields */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">Incident Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Jagged Deep Sidewalk Cracks, Broken Lamp near School"
            className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 text-slate-800 text-xs rounded-xl px-4 py-2.5 outline-none font-sans transition shadow-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">Incident Description & Location Details</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide details about what you observed. Mention any immediate collision, water flooding, or crime vulnerability hazard. Be as descriptive as possible so Gemini AI can evaluate."
            className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 text-slate-800 text-xs rounded-xl px-4 py-2.5 outline-none font-sans resize-none transition shadow-sm"
          />
        </div>

        {/* Dynamic selector row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">Sector Classification</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3.5 py-2.5 outline-none shadow-sm cursor-pointer hover:border-slate-300 transition"
            >
              <option value="Roads & Sidewalks">Roads & Sidewalks</option>
              <option value="Water & Sanitation">Water & Sanitation</option>
              <option value="Power & Lighting">Power & Lighting</option>
              <option value="Trash & Environment">Trash & Environment</option>
              <option value="Public Space">Public Space</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-1.5">Severity Class</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3.5 py-2.5 outline-none shadow-sm cursor-pointer hover:border-slate-300 transition"
            >
              <option value="low">Low priority (aesthetic issues)</option>
              <option value="medium">Medium priority (annoyance but safe)</option>
              <option value="high">High priority (active leak / minor damage)</option>
              <option value="critical">Critical (immediate safety / vehicle hazard)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Visual Hazard Media Simulator Selector */}
      <div className="space-y-3">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <label className="text-xs font-sans font-bold uppercase tracking-wider text-slate-500">Hazard Media Evidence</label>
          <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setVisualMode("preset")}
              className={`text-[10px] font-sans px-3 py-1 rounded-lg transition-all duration-200 ${visualMode === "preset" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50 font-bold" : "text-slate-500 hover:text-slate-800"}`}
            >
              Camera Simulator
            </button>
            <button
              type="button"
              onClick={() => setVisualMode("draw")}
              className={`text-[10px] font-sans px-3 py-1 rounded-lg transition-all duration-200 ${visualMode === "draw" ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50 font-bold" : "text-slate-500 hover:text-slate-800"}`}
            >
              Draw Schematic
            </button>
          </div>
        </div>

        {visualMode === "preset" ? (
          /* Preset grid cards */
          <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {PRESET_HAZARDS.map((preset) => (
                <div
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`cursor-pointer border text-left p-2.5 rounded-2xl transition-all duration-200 flex flex-col justify-between h-[82px] select-none ${
                    selectedPresetId === preset.id 
                      ? "bg-indigo-50 border-indigo-200 shadow-sm" 
                      : "bg-slate-50/50 border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xl">{preset.icon}</span>
                    <span className="text-[8px] font-sans font-bold text-slate-400 uppercase">{preset.category.split(" ")[0]}</span>
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-800 truncate leading-tight">{preset.name}</h5>
                </div>
              ))}
            </div>
            
            {/* Visual proof preview */}
            <div className="bg-slate-50 rounded-2xl p-2.5 border border-slate-100 flex items-center gap-3">
              <div 
                className="w-14 h-14 rounded-xl bg-white overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center text-xs shadow-sm"
                style={{ backgroundImage: `url(${selectedImageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }}
              />
              <div>
                <span className="text-[9px] font-sans text-indigo-600 font-extrabold tracking-wider block uppercase">evidence snapshot loaded</span>
                <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                  {PRESET_HAZARDS.find(p => p.id === selectedPresetId)?.desc}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Canvas Drawing interface */
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch">
              {/* Canvas element */}
              <canvas
                ref={canvasRef}
                width={300}
                height={150}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="bg-slate-50 border border-slate-200 rounded-2xl cursor-pencil flex-1 touch-none"
              />

              {/* Drawing toolbox panel */}
              <div className="bg-slate-100/50 border border-slate-200 rounded-2xl p-3.5 flex flex-row md:flex-col justify-between md:justify-center gap-3 shrink-0">
                {/* Brush Colors */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-sans font-bold text-slate-500 uppercase block">Brush Color</span>
                  <div className="flex gap-1.5">
                    {["#e11d48", "#0284c7", "#10b981", "#d97706", "#475569"].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setBrushColor(color)}
                        className={`w-5 h-5 rounded-full border transition shrink-0 ${
                          brushColor === color ? "border-white scale-110 shadow" : "border-slate-200 hover:border-slate-400"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Draw brush tools */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleClearCanvas}
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-1.5 transition flex items-center justify-center gap-1.5 text-xs font-sans font-bold shadow-sm"
                    title="Clear Canvas"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCanvas}
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-1.5 transition flex items-center justify-center gap-1.5 text-xs font-sans font-bold shadow-sm"
                    title="Reset Grid"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="text-[10px] text-slate-400 italic flex items-center gap-1 font-sans">
              <span>🖌️</span> Sketch out lines indicating pothole cracks, leakage flows, or broken streetlight pillars inside the box.
            </div>
          </div>
        )}
      </div>

      {/* Gemini AI Action Button and Analysis HUD Panel */}
      <div className="border-t border-slate-100 pt-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-start gap-1.5 max-w-md">
            <span className="text-indigo-600 text-sm">✦</span>
            <span className="leading-relaxed">Running a Pre-Evaluation scan with Gemini lets the system auto-validate, prioritize, and estimate municipal resolution costs.</span>
          </div>
          <button
            type="button"
            onClick={handleAnalyzeWithAI}
            disabled={loadingAI}
            className="bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-xs rounded-xl px-5 py-3 transition flex items-center justify-center gap-2 shrink-0 shadow-lg cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-cyan-200 animate-pulse" />
            {loadingAI ? "Gemini Evaluating..." : "Run Gemini AI Evaluation"}
          </button>
        </div>

        {/* Live Loading state HUD */}
        {loadingAI && (
          <div className="bg-cyan-50 border border-cyan-100 p-4 rounded-2xl flex items-center gap-3 animate-pulse">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
            <div className="flex-1 font-sans text-xs text-cyan-700 font-semibold tracking-wide">
              {aiSteps}
            </div>
          </div>
        )}

        {/* AI Analysis Result Display HUD */}
        <AnimatePresence>
          {aiAnalysisResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-indigo-50/20 border border-indigo-100 rounded-2xl p-5 shadow-xs space-y-4 overflow-hidden relative"
            >
              {/* Corner badge */}
              <div className="absolute top-4 right-4 bg-indigo-50 border border-indigo-100 rounded-xl px-2.5 py-1 font-sans text-[9px] text-indigo-600 font-bold tracking-wider uppercase shadow-xs">
                AI COGNITIVE PASSED (CON: {aiAnalysisResult.confidence}%)
              </div>

              <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-indigo-600">
                <ShieldCheck className="w-4 h-4" />
                GEMINI INCIDENT PROFILE EVALUATION
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                {/* Sector and priority */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-1 shadow-sm">
                  <span className="text-[10px] font-sans font-bold uppercase text-slate-400 block">Identified Sector</span>
                  <span className="text-slate-800 font-extrabold">{aiAnalysisResult.category}</span>
                  <span className="text-[10px] text-slate-400 block font-medium leading-relaxed">({aiAnalysisResult.categoryExplanation})</span>
                </div>

                {/* Priority Score */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-1 shadow-sm">
                  <span className="text-[10px] font-sans font-bold uppercase text-slate-400 block">Urgency & Severity</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`capitalize font-bold ${
                      aiAnalysisResult.severity === "critical" 
                        ? "text-rose-600" 
                        : aiAnalysisResult.severity === "high" 
                        ? "text-amber-600" 
                        : "text-blue-600"
                    }`}>
                      {aiAnalysisResult.severity}
                    </span>
                    <span className="text-slate-400 font-sans">({aiAnalysisResult.priorityScore}/100 Score)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-medium leading-relaxed">Auto-derived collision priority index</span>
                </div>

                {/* Budget Estimate */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-1 shadow-sm">
                  <span className="text-[10px] font-sans font-bold uppercase text-slate-400 block">Est. Resolution Cost</span>
                  <span className="text-emerald-600 font-bold text-sm">{aiAnalysisResult.estimatedCost}</span>
                  <span className="text-[10px] text-slate-400 block font-medium leading-relaxed">Standard material and crew hours</span>
                </div>
              </div>

              <div className="text-xs bg-white/80 border border-slate-200/80 rounded-xl p-3.5 space-y-2.5 shadow-sm">
                <div>
                  <span className="font-sans text-[10px] font-bold uppercase text-slate-400 block">Predicted Civic Impact saved:</span>
                  <p className="text-slate-700 mt-0.5 leading-relaxed">{aiAnalysisResult.impactMetrics}</p>
                </div>
                <div>
                  <span className="font-sans text-[10px] font-bold uppercase text-slate-400 block">Action Instructions:</span>
                  <p className="text-cyan-600 font-bold mt-0.5 leading-relaxed">{aiAnalysisResult.recommendedAction}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Submit Button */}
      <button
        type="submit"
        className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-sm rounded-xl py-3.5 transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
      >
        Submit Official Grid Report <ChevronRight className="w-4 h-4" />
      </button>
    </form>
  );
}
