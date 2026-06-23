import React, { useState, useEffect } from "react";
import {
  Youtube,
  Settings2,
  Sliders,
  Terminal,
  Activity,
  Flame,
  CheckCircle,
  Video,
  Grid,
  Sparkles,
  HelpCircle,
  Database,
  ArrowRight,
  BrainCircuit,
  LayoutGrid,
  LineChart
} from "lucide-react";
import ChannelManagement from "./components/ChannelManagement";
import GenerationSettings from "./components/GenerationSettings";
import HighlightPipeline from "./components/HighlightPipeline";
import ShortsLibrary from "./components/ShortsLibrary";
import VideoPlayerEditModal from "./components/VideoPlayerEditModal";
import AIEngineHub from "./components/AIEngineHub";
import SocialPlanner from "./components/SocialPlanner";
import SpeechAnalytics from "./components/SpeechAnalytics";
import { Channel, Settings, Clip, PipelineState, Category, CaptionStyle } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"library" | "channels" | "pipeline" | "settings" | "assistant" | "social-sched" | "analytics">("library");

  // State arrays synchronised via backend fetches
  const [channels, setChannels] = useState<Channel[]>([]);
  const [settings, setSettings] = useState<Settings>({
    shorts_per_day: 5,
    clip_duration: 30,
    caption_style: CaptionStyle.STYLE_A
  });
  const [clips, setClips] = useState<Clip[]>([]);
  const [pipelineState, setPipelineState] = useState<PipelineState>({
    status: "idle",
    progress: 0,
    currentVideoTitle: "",
    logs: []
  });

  // Edit modal
  const [activeEditClip, setActiveEditClip] = useState<Clip | null>(null);

  // Sync actions
  const fetchChannels = async () => {
    try {
      const res = await fetch("/api/channels");
      const data = await res.json();
      setChannels(data);
    } catch (e) {
      console.error("Error fetching channels:", e);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      setSettings(data);
    } catch (e) {
      console.error("Error fetching settings:", e);
    }
  };

  const fetchLibrary = async () => {
    try {
      const res = await fetch("/api/library");
      const data = await res.json();
      setClips(data);
    } catch (e) {
      console.error("Error fetching library:", e);
    }
  };

  const fetchPipelineState = async () => {
    try {
      const res = await fetch("/api/pipeline/state");
      const data = await res.json();
      setPipelineState(data);
    } catch (e) {
      console.error("Error fetching pipeline state", e);
    }
  };

  // Run initial reads
  useEffect(() => {
    fetchChannels();
    fetchSettings();
    fetchLibrary();
    fetchPipelineState();
  }, []);

  // Poll pipeline state periodically if active
  useEffect(() => {
    let timer: any = null;
    const isProcessing =
      pipelineState.status !== "idle" &&
      pipelineState.status !== "completed" &&
      pipelineState.status !== "failed";

    if (isProcessing) {
      timer = setInterval(() => {
        fetchPipelineState();
        // Also refresh library periodically to capture newly finished clips
        fetchLibrary();
      }, 2000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [pipelineState.status]);

  // Operations handlers
  const handleAddChannel = async (name: string, url: string, category: Category) => {
    try {
      await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, youtube_url: url, category })
      });
      fetchChannels();
    } catch (e) {
      console.error("Error creating channel", e);
    }
  };

  const handleToggleChannel = async (channelId: string) => {
    try {
      await fetch(`/api/channels/${channelId}/toggle`, { method: "PUT" });
      fetchChannels();
    } catch (e) {
      console.error("Error toggling channel active status", e);
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    try {
      await fetch(`/api/channels/${channelId}`, { method: "DELETE" });
      fetchChannels();
    } catch (e) {
      console.error("Error deleting channel", e);
    }
  };

  const handleSaveSettings = async (updatedSettings: Settings) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings)
      });
      const data = await res.json();
      setSettings(data);
    } catch (e) {
      console.error("Error saving settings", e);
    }
  };

  const handleSaveClipDetails = async (updatedClip: Clip) => {
    try {
      const res = await fetch(`/api/library/${updatedClip.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedClip)
      });
      const data = await res.json();
      
      // Update local state list
      setClips(prev => prev.map(c => c.id === data.id ? data : c));
      setActiveEditClip(null);
    } catch (e) {
      console.error("Error updating clip details", e);
    }
  };

  const handleDeleteClip = async (clipId: string) => {
    if (!confirm("Are you sure you want to remove this segment clip permanently from the database?")) return;
    try {
      await fetch(`/api/library/${clipId}`, { method: "DELETE" });
      fetchLibrary();
    } catch (e) {
      console.error("Error deleting library clip", e);
    }
  };

  const handleTriggerPipeline = async (url: string, speaker: string, category: Category, transcript: string, numClips: number, clipDuration: number) => {
    try {
      await fetch("/api/process-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtube_url: url,
          speaker_name: speaker,
          category,
          custom_transcript: transcript,
          num_clips: numClips,
          clip_duration: clipDuration
        })
      });
      // Set active tab to let user see logs
      setActiveTab("pipeline");
      // Fetch status right away
      fetchPipelineState();
    } catch (e) {
      console.error("Error dispatching manual pipeline", e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-yellow-500 selection:text-slate-950">
      
      {/* Dynamic progress loader across the header when rendering */}
      {pipelineState.status !== "idle" && pipelineState.status !== "completed" && pipelineState.status !== "failed" && (
        <div className="h-1 bg-slate-900 w-full shrink-0 relative overflow-hidden">
          <div className="absolute top-0 bottom-0 bg-gradient-to-r from-yellow-500 to-amber-500 animate-pulse transition-all duration-300" style={{ width: `${pipelineState.progress}%` }} />
        </div>
      )}

      {/* Global Brand Header */}
      <header className="border-b border-slate-900 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-yellow-400 rounded-xl flex items-center justify-center text-slate-950 hover:rotate-6 transition-transform">
            <Video size={18} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5 font-sans">
              InsightVault
              <span className="bg-yellow-400/10 text-yellow-400 text-[9px] font-mono px-1.5 py-0.5 rounded-full border border-yellow-500/10 font-bold tracking-widest uppercase">
                v1.0 MVP
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-medium tracking-wide">AI Inspirational Clip Generator</p>
          </div>
        </div>

        {/* Global Pipeline Indicators */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 bg-slate-900/60 border border-slate-850 px-3 py-1 rounded-xl text-xs text-slate-400">
            <div className={`h-2 w-2 rounded-full ${pipelineState.status !== "idle" ? "bg-amber-400 animate-ping" : "bg-emerald-500"}`} />
            <span className="font-mono text-[11px]">
              {pipelineState.status === "idle" ? "Engine Ready" : `Pipeline: ${pipelineState.status}`}
            </span>
          </div>

          <div className="h-2 w-2 rounded-full bg-slate-800" />
          <span className="text-xs text-slate-400 font-mono hidden md:inline">2026 Season</span>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 flex flex-col md:flex-row gap-8 items-start">
        
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-56 shrink-0 flex flex-row md:flex-col gap-1.5 bg-slate-900/10 md:bg-transparent p-1 md:p-0 rounded-2xl border border-slate-900 md:border-transparent overflow-x-auto select-none">
          <button
            onClick={() => setActiveTab("library")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "library"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <Grid size={15} />
            Shorts Library
          </button>

          <button
            onClick={() => setActiveTab("channels")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "channels"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <Youtube size={15} />
            Channels Queue
          </button>

          <button
            onClick={() => setActiveTab("pipeline")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "pipeline"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <Activity size={15} className={pipelineState.status !== "idle" ? "animate-pulse" : ""} />
            Highlight Workspace
          </button>

          <button
            onClick={() => setActiveTab("assistant")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "assistant"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <BrainCircuit size={15} />
            AI Wisdom Suite
          </button>

          <button
            onClick={() => setActiveTab("social-sched")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "social-sched"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <LayoutGrid size={15} />
            Campaign Suite
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "analytics"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <LineChart size={15} />
            Speech Analytics
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
              activeTab === "settings"
                ? "bg-slate-900 text-yellow-400 border border-slate-800"
                : "text-slate-400 hover:text-white hover:bg-slate-905/30"
            }`}
          >
            <Settings2 size={15} />
            Daily Rules
          </button>
        </aside>

        {/* Dynamic Panel Canvas */}
        <main className="flex-1 w-full space-y-6">
          {activeTab === "library" && (
            <ShortsLibrary
              clips={clips}
              onOpenEditModal={(clip) => setActiveEditClip(clip)}
              onDeleteClip={handleDeleteClip}
            />
          )}

          {activeTab === "channels" && (
            <ChannelManagement
              channels={channels}
              onAddChannel={handleAddChannel}
              onToggleChannel={handleToggleChannel}
              onDeleteChannel={handleDeleteChannel}
            />
          )}

          {activeTab === "pipeline" && (
            <HighlightPipeline
              pipelineState={pipelineState}
              onTriggerPipeline={handleTriggerPipeline}
              clips={clips}
              onOpenEditModal={(clip) => setActiveEditClip(clip)}
            />
          )}

          {activeTab === "assistant" && (
            <AIEngineHub
              clips={clips}
              onOpenEditModal={(clip) => setActiveEditClip(clip)}
            />
          )}

          {activeTab === "social-sched" && (
            <SocialPlanner
              clips={clips}
            />
          )}

          {activeTab === "analytics" && (
            <SpeechAnalytics
              clips={clips}
            />
          )}

          {activeTab === "settings" && (
            <GenerationSettings
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </main>

      </div>

      {/* Embedded video player subtitle customiser modal container */}
      {activeEditClip && (
        <VideoPlayerEditModal
          clip={activeEditClip}
          onClose={() => setActiveEditClip(null)}
          onSave={handleSaveClipDetails}
        />
      )}

      {/* Professional Footer status details */}
      <footer className="border-t border-slate-900 mt-auto px-4 md:px-8 py-4 bg-slate-950/40 text-left shrink-0">
        <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-600 font-medium">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>SpeakerShorts Speech Processing Node online. Memory Stack persistence synchronized.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 cursor-help">API Status</span>
            <span className="hover:text-slate-400 cursor-help">Telemetry Docs</span>
            <span>Local 2026 System Core</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
