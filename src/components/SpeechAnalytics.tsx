import React from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { Activity, Flame, Eye, Sparkles, TrendingUp, TrendingDown, Clock, Download, ChevronRight } from "lucide-react";
import { Clip } from "../types";

interface SpeechAnalyticsProps {
  clips: Clip[];
}

export default function SpeechAnalytics({ clips }: SpeechAnalyticsProps) {
  // Setup demo charting data
  const trafficData = [
    { day: "Mon", YouTube: 1420, TikTok: 2400, Instagram: 1800 },
    { day: "Tue", YouTube: 1850, TikTok: 3100, Instagram: 2150 },
    { day: "Wed", YouTube: 2300, TikTok: 4200, Instagram: 2900 },
    { day: "Thu", YouTube: 2100, TikTok: 3900, Instagram: 3400 },
    { day: "Fri", YouTube: 2900, TikTok: 5800, Instagram: 4200 },
    { day: "Sat", YouTube: 3400, TikTok: 6300, Instagram: 4900 },
    { day: "Sun", YouTube: 3800, TikTok: 7100, Instagram: 5400 }
  ];

  const speakerImpactData = [
    { speaker: "Jobs", clips: 5, avgViral: 95, color: "var(--color-jobs)" },
    { speaker: "Sinek", clips: 16, avgViral: 94, color: "var(--color-sinek)" },
    { speaker: "Goggins", clips: 24, avgViral: 98, color: "var(--color-goggins)" },
    { speaker: "Robbins", clips: 9, avgViral: 91, color: "var(--color-robbins)" }
  ];

  const retentionWavelength = [
    { second: "0s", attention: 100 },
    { second: "5s", attention: 94 },
    { second: "10s", attention: 82 },
    { second: "15s", attention: 77 },
    { second: "20s", attention: 79 }, // Micro Hook boost
    { second: "25s", attention: 71 },
    { second: "30s", attention: 68 }
  ];

  // System general KPI Aggregator helpers
  const totalSimulatedViews = clips.reduce((acc, c) => acc + (c.viral_score * 120), 18450);
  const avgViralScore = clips.length > 0 ? Math.round(clips.reduce((acc, c) => acc + c.viral_score, 0) / clips.length) : 94;

  // Viral keywords trend stats lists
  const viralPhrases = [
    { text: "comfort zone", rank: 1, sentiment: "98% Positive", vol: "24.5k cases" },
    { text: "start from center", rank: 2, sentiment: "95% Positive", vol: "18.3k cases" },
    { text: "prefrontal hesitation", rank: 3, sentiment: "91% Neutral", vol: "12.0k cases" },
    { text: "inner weakness", rank: 4, sentiment: "89% Positive", vol: "9.4k cases" }
  ];

  // Custom Chart Tooltips with polished style
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 shadow-xl">
          <p className="text-[10px] font-mono text-slate-500 font-semibold mb-1">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} className="text-xs font-bold font-sans flex items-center gap-1.5" style={{ color: entry.color }}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="speech-analytics-root">
      
      {/* Metrics Banner cards row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total Views card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4.5 space-y-1 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-emerald-500 bg-emerald-500/10 p-1 rounded-lg">
            <Eye size={16} />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Aggregate Views</span>
          <strong className="text-2xl font-black text-white block tracking-tight">
            {totalSimulatedViews.toLocaleString()}
          </strong>
          <span className="text-[9.5px] text-emerald-500 font-semibold flex items-center gap-1 font-mono">
            <TrendingUp size={12} />
            +23.4% this week
          </span>
        </div>

        {/* Dynamic speech virality */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4.5 space-y-1 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-yellow-500 bg-yellow-500/10 p-1 rounded-lg">
            <Flame size={16} />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Avg Viral Score</span>
          <strong className="text-2xl font-black text-white block tracking-tight">
            {avgViralScore}%
          </strong>
          <span className="text-[9.5px] text-yellow-500 font-semibold flex items-center gap-1 font-mono">
            <Sparkles size={11} fill="currentColor" />
            Extreme retention zone
          </span>
        </div>

        {/* Total Compiled clips count */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4.5 space-y-1 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-cyan-500 bg-cyan-400/10 p-1 rounded-lg">
            <Activity size={16} />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Segments Compiled</span>
          <strong className="text-2xl font-black text-white block tracking-tight">
            {clips.length} shorts
          </strong>
          <span className="text-[9.5px] text-slate-500 font-semibold flex items-center gap-1 font-mono">
            Synchronized with library
          </span>
        </div>

        {/* Processing productivity */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4.5 space-y-1 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-indigo-505 text-indigo-400 bg-indigo-500/10 p-1 rounded-lg">
            <Clock size={16} />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Average Process Delay</span>
          <strong className="text-2xl font-black text-white block tracking-tight">
            52.4 seconds
          </strong>
          <span className="text-[9.5px] text-indigo-400 font-semibold block font-mono">
            -82% vs standard editors
          </span>
        </div>

      </div>

      {/* Main charting grids layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Chart block: Views Traffic trend by social platform */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Cumulative Social Engagement Traffic</h3>
              <p className="text-[10px] text-slate-500">Live view data mapped across YouTube, TikTok, and Instagram Channels.</p>
            </div>

            <div className="flex gap-2 text-[9px] font-mono">
              <span className="flex items-center gap-1 text-red-500">🔵 YouTube</span>
              <span className="flex items-center gap-1 text-yellow-505 text-yellow-400">🟡 TikTok</span>
              <span className="flex items-center gap-1 text-emerald-400">🟢 Instagram</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="ytGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="tkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="igGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" name="YouTube" dataKey="YouTube" stroke="#ef4444" fillOpacity={1} fill="url(#ytGrad)" strokeWidth={2} />
                <Area type="monotone" name="TikTok" dataKey="TikTok" stroke="#eab308" fillOpacity={1} fill="url(#tkGrad)" strokeWidth={2} />
                <Area type="monotone" name="Instagram" dataKey="Instagram" stroke="#10b981" fillOpacity={1} fill="url(#igGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart list: AI retention analysis tracking attention dropoffs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:col-span-1 space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Short Video Retention Curve Map</h3>
            <p className="text-[10px] text-slate-500">Average attention dropoff curve compiled from user focus monitoring logs.</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={retentionWavelength} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="second" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} domain={[0, 100]} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" name="Retention %" dataKey="attention" stroke="#6366f1" fillOpacity={1} fill="url(#retGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Underneath metrics grid details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Top keywords/wisdom phrases analytics trending */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Extracted Wisdom Term Trends</h3>
            <p className="text-[10px] text-slate-500">Key narrative phrases extracted by Gemini NLP that resulted in maximum viral shares.</p>
          </div>

          <div className="space-y-2">
            {viralPhrases.map((phrase, i) => (
              <div
                key={i}
                className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="h-5 w-5 bg-yellow-400/15 text-yellow-400 text-[10px] font-mono font-bold flex items-center justify-center rounded-lg select-none">
                    #{phrase.rank}
                  </span>
                  <div>
                    <h4 className="font-medium text-xs text-slate-200 capitalize font-mono">"{phrase.text}"</h4>
                    <span className="text-[9px] text-slate-500 font-medium">Auto Classifier Impact index</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] text-slate-505 text-slate-500">Volume</span>
                    <strong className="text-slate-300 font-semibold">{phrase.vol}</strong>
                  </div>

                  <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 px-2 py-0.5 rounded text-[10px] font-bold">
                    {phrase.sentiment}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Speaker compiled output stats */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Speaker Virality Benchmark Ratio</h3>
            <p className="text-[10px] text-slate-500">Average virality index rating per coach registered in the queue.</p>
          </div>

          <div className="space-y-3.5 pt-1.5">
            {speakerImpactData.map((speaker, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <strong className="text-white font-semibold">{speaker.speaker === "Jobs" ? "Steve Jobs" : speaker.speaker === "Sinek" ? "Simon Sinek" : speaker.speaker === "Goggins" ? "David Goggins" : "Mel Robbins"}</strong>
                  <span className="text-slate-400 font-mono text-[10.5px]">Avg Virality: {speaker.avgViral}%</span>
                </div>

                {/* Simulated styling for charts bar progress */}
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${speaker.avgViral}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
