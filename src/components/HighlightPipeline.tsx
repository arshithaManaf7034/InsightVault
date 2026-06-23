import React, { useState } from "react";
import {
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Activity,
  CheckCircle2,
  Cpu,
  Download,
  Video,
  ExternalLink,
  ChevronDown,
  Clock,
  Youtube,
  Eye,
  Settings,
  Flame,
  Globe
} from "lucide-react";
import { PipelineState, Category, Clip } from "../types";

interface HighlightPipelineProps {
  pipelineState: PipelineState;
  onTriggerPipeline: (
    youtubeUrl: string,
    speakerName: string,
    category: Category,
    customTranscript: string,
    numClips: number,
    clipDuration: number
  ) => void;
  clips?: Clip[];
  onOpenEditModal?: (clip: Clip) => void;
}

export default function HighlightPipeline({
  pipelineState,
  onTriggerPipeline,
  clips = [],
  onOpenEditModal
}: HighlightPipelineProps) {
  const [url, setUrl] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [numClips, setNumClips] = useState<3 | 5 | 10>(3);
  const [clipDuration, setClipDuration] = useState<30 | 45 | 60>(45);
  const [category, setCategory] = useState<Category | "AUTO_DETECT">("AUTO_DETECT");
  const [customTranscript, setCustomTranscript] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  // Keep track of the last processed URL so we can filter results
  const [lastProcessedUrl, setLastProcessedUrl] = useState<string | null>(null);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    // Standardize to MOTIVATION if AUTO_DETECT or similar
    const resolvedCat = category === "AUTO_DETECT" ? Category.MOTIVATION : category;
    const resolvedSpeaker = speaker.trim() || "Inspirational Speaker";

    setLastProcessedUrl(url.trim());
    onTriggerPipeline(
      url.trim(),
      resolvedSpeaker,
      resolvedCat,
      customTranscript.trim(),
      numClips,
      clipDuration
    );
  };

  // Helper to filter and return clips generated from last processed URL
  const generatedClips = clips.filter(
    (c) => lastProcessedUrl && c.source_video_url === lastProcessedUrl
  );

  // Status mapping to progressive phases
  // statuses: "idle" | "fetching" | "transcribing" | "analyzing" | "rendering" | "completed" | "failed"
  const getStepStatus = (step: "fetch" | "transcribe" | "analyze" | "render") => {
    const status = pipelineState.status;
    if (status === "idle") return "pending";
    if (status === "failed") return "error";

    const order = ["fetching", "transcribing", "analyzing", "rendering", "completed"];
    const stepIndices: Record<string, number> = {
      fetch: 0,
      transcribe: 1,
      analyze: 2,
      render: 3
    };

    const currentIdx = order.indexOf(status);
    const targetIdx = stepIndices[step];

    if (currentIdx > targetIdx) return "completed";
    if (currentIdx === targetIdx) return "active";
    return "pending";
  };

  // Quick preset links
  const selectPreset = (sampleUrl: string, sampleSpeaker: string, sampleCat: Category) => {
    setUrl(sampleUrl);
    setSpeaker(sampleSpeaker);
    setCategory(sampleCat);
  };

  // Simulated download action
  const handleDownloadFile = (clip: Clip) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(clip, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `${clip.title.toLowerCase().replace(/\s+/g, "_")}.mp4`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const isProcessing =
    pipelineState.status !== "idle" &&
    pipelineState.status !== "completed" &&
    pipelineState.status !== "failed";

  return (
    <div className="space-y-6" id="insightvault-compiler-root">
      
      {/* Brand Hero Callout */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles size={110} className="text-yellow-400 rotate-12" />
        </div>
        <div className="max-w-2xl">
          <span className="text-yellow-400 font-mono text-[10px] tracking-wider uppercase font-bold bg-yellow-400/10 px-2.5 py-1 rounded-full border border-yellow-500/10">
            InsightVault Generator
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-3 font-sans">
            AI Inspirational Clip Creator
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
            Turn long motivational videos, podcasts, speeches, or interviews into highly viral short vertical clips instantly. Simple settings, zero editing skills needed.
          </p>
        </div>
      </div>

      {/* Screen 1 — Home / Input Panel */}
      {!isProcessing && pipelineState.status !== "completed" && (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-semibold text-white text-base flex items-center gap-2">
              <Youtube className="text-red-500" size={18} />
              Set Your Clip Preferences
            </h3>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-slate-400 hover:text-yellow-400 text-xs font-mono select-none transition-colors"
              type="button"
            >
              {showAdvanced ? "Hide Advanced" : "Show Paste Transcript"}
            </button>
          </div>

          <form onSubmit={handleStart} className="space-y-5">
            {/* YouTube URL input */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Paste YouTube video URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=qp0HIF3SfI4"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 rounded-xl pl-4 pr-24 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-colors"
                  id="insightvault-youtube-url"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text.startsWith("http")) setUrl(text);
                    } catch {}
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  PASTE
                </button>
              </div>
            </div>

            {/* Grid of basic parameters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Speaker Custom Header */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                  Speaker/Creator Name (Optional)
                </label>
                <input
                  type="text"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                  placeholder="e.g., Steve Jobs, David Goggins"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none transition-colors"
                />
              </div>

              {/* Topic category */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                  Content Type
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="AUTO_DETECT">Auto Detect (Default)</option>
                  <option value={Category.MOTIVATION}>Motivation</option>
                  <option value={Category.LEADERSHIP}>Leadership</option>
                  <option value={Category.BUSINESS}>Business</option>
                  <option value={Category.FAITH}>Faith</option>
                  <option value={Category.PRODUCTIVITY}>Productivity</option>
                  <option value={Category.SUCCESS}>Success</option>
                  <option value={Category.DISCIPLINE}>Discipline</option>
                </select>
              </div>
            </div>

            {/* Radio options for Clip Quantity */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Number of Clips to Extract
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[3, 5, 10].map((num) => (
                  <label
                    key={num}
                    onClick={() => setNumClips(num as any)}
                    className={`border rounded-xl p-3.5 flex flex-col items-center justify-center cursor-pointer transition-all ${
                      numClips === num
                        ? "bg-yellow-400/10 border-yellow-500 text-yellow-400"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <span className="text-sm font-bold font-mono">{num}</span>
                    <span className="text-[10px] text-slate-500 tracking-wider uppercase mt-1">Clips</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Radio options for Clip Duration */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Target Clip Duration
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[30, 45, 60].map((dur) => (
                  <label
                    key={dur}
                    onClick={() => setClipDuration(dur as any)}
                    className={`border rounded-xl p-3.5 flex flex-col items-center justify-center cursor-pointer transition-all ${
                      clipDuration === dur
                        ? "bg-yellow-400/10 border-yellow-500 text-yellow-400"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <span className="text-sm font-bold font-mono">{dur}s</span>
                    <span className="text-[10px] text-slate-500 tracking-wider uppercase mt-1">Seconds</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Optional manual script preloading */}
            {showAdvanced && (
              <div className="space-y-1.5 animate-slide-in">
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                  Assist Transcription (Paste Custom Text Script)
                </label>
                <textarea
                  rows={4}
                  value={customTranscript}
                  onChange={(e) => setCustomTranscript(e.target.value)}
                  placeholder="Insert speech transcript paragraphs to override or assist our highlight engine..."
                  className="w-full bg-slate-950 border border-slate-805 rounded-xl px-4 py-2 text-xs text-slate-300 placeholder-slate-700 focus:outline-none focus:border-yellow-500 font-mono resize-none leading-relaxed"
                />
              </div>
            )}

            {/* Main Generate Button */}
            <button
              type="submit"
              disabled={!url}
              className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-xl py-3.5 text-sm transition-all flex items-center justify-center gap-2 select-none shadow-md shadow-yellow-500/10 cursor-pointer"
              id="insightvault-generate-btn"
            >
              <Play size={16} fill="currentColor" />
              Generate Inspirational Clips
            </button>
          </form>

          {/* Preset templates for beautiful demonstration quick-start */}
          <div className="pt-4 border-t border-slate-800/80">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">
              Or Try One of Our Preloaded Motivational Speech Templates:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  selectPreset(
                    "https://www.youtube.com/watch?v=UF8uR6Z6KLc",
                    "Steve Jobs",
                    Category.MOTIVATION
                  )
                }
                className="bg-slate-950/40 border border-slate-850 hover:border-slate-800 text-left p-3 rounded-xl text-xs transition-all group flex items-start gap-3"
              >
                <div className="h-6 w-6 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-mono font-black shrink-0">
                  S
                </div>
                <div className="truncate">
                  <span className="block font-semibold text-slate-300 group-hover:text-yellow-400">
                    Steve Jobs On Love For Great Work
                  </span>
                  <p className="text-[10px] text-slate-500 truncate leading-relaxed">
                    "Only way to be satisfied is do what you believe is great work..."
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  selectPreset(
                    "https://www.youtube.com/watch?v=PX_Y9L6eIcs",
                    "Denzel Washington",
                    Category.MOTIVATION
                  )
                }
                className="bg-slate-950/40 border border-slate-850 hover:border-slate-800 text-left p-3 rounded-xl text-xs transition-all group flex items-start gap-3"
              >
                <div className="h-6 w-6 rounded bg-purple-500/10 text-purple-400 flex items-center justify-center font-mono font-black shrink-0">
                  D
                </div>
                <div className="truncate">
                  <span className="block font-semibold text-slate-300 group-hover:text-yellow-400">
                    Denzel Washington Fail Big Forward
                  </span>
                  <p className="text-[10px] text-slate-500 truncate leading-relaxed">
                    "Take immense risks. To get something you never had, you must..."
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen 2 — Processing Screen */}
      {isProcessing && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 text-center max-w-2xl mx-auto my-4 shadow-xl">
          <div className="space-y-2">
            <div className="relative inline-flex items-center justify-center mr-auto ml-auto mb-2">
              <div className="h-14 w-14 rounded-full bg-yellow-400/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400 animate-spin" />
              <Activity size={20} className="text-yellow-400 absolute animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Processing Video...</h3>
            <p className="text-xs text-slate-400">
              InsightVault is extracting golden key highlights from the source material
            </p>
          </div>

          {/* Progress Tracker Cards */}
          <div className="bg-slate-950/50 border border-slate-850 rounded-xl p-4 text-left space-y-4">
            {/* Step 1: Downloading Video */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-mono ${
                    getStepStatus("fetch") === "completed"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : getStepStatus("fetch") === "active"
                      ? "bg-yellow-400/20 text-yellow-400 animate-pulse"
                      : "bg-slate-900 text-slate-600"
                  }`}
                >
                  {getStepStatus("fetch") === "completed" ? "✓" : "1"}
                </div>
                <span
                  className={
                    getStepStatus("fetch") === "active"
                      ? "font-semibold text-slate-200"
                      : "text-slate-400"
                  }
                >
                  Downloading Video Stream
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {getStepStatus("fetch") === "completed"
                  ? "✓ Done"
                  : getStepStatus("fetch") === "active"
                  ? "In Progress"
                  : "Pending"}
              </span>
            </div>

            {/* Step 2: Transcribing speech */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-mono ${
                    getStepStatus("transcribe") === "completed"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : getStepStatus("transcribe") === "active"
                      ? "bg-yellow-400/20 text-yellow-400 animate-pulse"
                      : "bg-slate-900 text-slate-600"
                  }`}
                >
                  {getStepStatus("transcribe") === "completed" ? "✓" : "2"}
                </div>
                <span
                  className={
                    getStepStatus("transcribe") === "active"
                      ? "font-semibold text-slate-200"
                      : "text-slate-400"
                  }
                >
                  Transcribing Speech (Whisper Model)
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {getStepStatus("transcribe") === "completed"
                  ? "✓ Done"
                  : getStepStatus("transcribe") === "active"
                  ? "Running STT"
                  : "Pending"}
              </span>
            </div>

            {/* Step 3: Finding Inspirational Moments */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-mono ${
                    getStepStatus("analyze") === "completed"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : getStepStatus("analyze") === "active"
                      ? "bg-yellow-400/20 text-yellow-400 animate-pulse"
                      : "bg-slate-900 text-slate-600"
                  }`}
                >
                  {getStepStatus("analyze") === "completed" ? "✓" : "3"}
                </div>
                <span
                  className={
                    getStepStatus("analyze") === "active"
                      ? "font-semibold text-slate-200"
                      : "text-slate-400"
                  }
                >
                  Finding Inspirational Moments
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {getStepStatus("analyze") === "completed"
                  ? "✓ Done"
                  : getStepStatus("analyze") === "active"
                  ? "Semantic Scan"
                  : "Pending"}
              </span>
            </div>

            {/* Step 4: Generating Clips & Subtitles */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-mono ${
                    getStepStatus("render") === "completed"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : getStepStatus("render") === "active"
                      ? "bg-yellow-400/20 text-yellow-400 animate-pulse"
                      : "bg-slate-900 text-slate-600"
                  }`}
                >
                  {getStepStatus("render") === "completed" ? "✓" : "4"}
                </div>
                <span
                  className={
                    getStepStatus("render") === "active"
                      ? "font-semibold text-slate-200"
                      : "text-slate-400"
                  }
                >
                  Generating {numClips} Vertical Shorts (FFmpeg)
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {getStepStatus("render") === "completed"
                  ? "✓ Done"
                  : getStepStatus("render") === "active"
                  ? "Rendering 9:16"
                  : "Pending"}
              </span>
            </div>
          </div>

          {/* Progress bar info */}
          <div className="space-y-1.5 text-left">
            <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
              <span>Overall Compile Status</span>
              <span className="text-yellow-400 font-bold">{pipelineState.progress}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-850">
              <div
                className="bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${pipelineState.progress}%` }}
              />
            </div>
          </div>

          {/* Console logger fold trigger */}
          <div className="pt-2">
            <button
              onClick={() => setShowLogs(!showLogs)}
              className="px-4 py-2 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-white rounded-lg transition-colors flex items-center gap-2 mr-auto ml-auto cursor-pointer"
              type="button"
            >
              <Terminal size={12} />
              {showLogs ? "Hide Development Logs" : "Show Development Logs"}
            </button>

            {showLogs && (
              <div className="mt-3 bg-slate-950 border border-slate-850 rounded-xl p-3 text-left font-mono text-[10px] text-slate-500 h-44 overflow-y-auto space-y-1.5 leading-relaxed">
                {pipelineState.logs.slice().reverse().map((log, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-slate-600">[{log.timestamp}]</span>
                    <span
                      className={
                        log.level === "success"
                          ? "text-emerald-400"
                          : log.level === "error"
                          ? "text-red-400"
                          : log.level === "warning"
                          ? "text-yellow-400"
                          : "text-slate-400"
                      }
                    >
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Screen 3 — Results View */}
      {pipelineState.status === "completed" && (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <span className="text-[10px] tracking-widest font-mono uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md font-bold">
                ✓ Generation Completed Successfully
              </span>
              <h3 className="font-bold text-white text-lg mt-1">Generated Inspirational Clips</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Here are the {numClips} professional-grade clips InsightVault extracted from the video.
              </p>
            </div>

            <button
              onClick={() => {
                setUrl("");
                setNumClips(3);
                setClipDuration(45);
                setCategory("AUTO_DETECT");
                // Reset state in server side is done or back to home
                window.location.reload();
              }}
              className="bg-slate-950 hover:bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-300 hover:text-white rounded-xl transition-all font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
            >
              <RotateCcw size={13} />
              Process Another Video
            </button>
          </div>

          {/* Grid list of extracted clips */}
          {generatedClips.length === 0 ? (
            <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-850">
              <p className="text-slate-400 text-sm font-semibold">Preparing clip listings...</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Your clips are ready and populated. If they don't appear, please check the general library tab.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {generatedClips.map((clip, index) => (
                <div
                  key={clip.id}
                  className="bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-stretch justify-between transition-colors group"
                >
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded-full border border-yellow-500/10 font-bold">
                        Clip #{index + 1}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">
                        {clip.category}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-200 truncate group-hover:text-yellow-400 transition-colors">
                      {clip.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {clip.description}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono pt-1">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Clock size={12} className="text-slate-500" />
                        Duration: 00:{clip.end_time - clip.start_time}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Flame size={12} className="text-amber-500" />
                        Viral Score: {clip.viral_score}%
                      </span>
                    </div>
                  </div>

                  {/* Actions vertical pile matching standard mockup layout */}
                  <div className="flex flex-row md:flex-col gap-2 shrink-0 justify-end md:justify-center items-stretch md:w-28 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-slate-900 md:pl-4">
                    <button
                      onClick={() => onOpenEditModal?.(clip)}
                      className="flex-1 bg-slate-900 hover:bg-slate-850 text-slate-200 hover:text-white text-xs font-semibold py-2 px-3 rounded-lg border border-slate-800 transition-all flex items-center justify-center gap-1.5 cursor-pointer selection:bg-transparent"
                    >
                      <Eye size={13} />
                      Preview
                    </button>
                    <button
                      onClick={() => handleDownloadFile(clip)}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-bold py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download size={13} />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
