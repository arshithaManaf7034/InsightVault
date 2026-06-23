import React, { useState } from "react";
import { Search, Flame, RefreshCw, Calendar, Download, Play, Trash2, Edit3, Grid, ListFilter } from "lucide-react";
import { Clip, Category } from "../types";

interface ShortsLibraryProps {
  clips: Clip[];
  onOpenEditModal: (clip: Clip) => void;
  onDeleteClip: (id: string) => void;
}

export default function ShortsLibrary({ clips, onOpenEditModal, onDeleteClip }: ShortsLibraryProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"viral_score" | "created_at">("viral_score");

  // Filtered & Sorted clips
  const filteredClips = clips
    .filter((clip) => {
      const matchSearch =
        clip.title.toLowerCase().includes(search.toLowerCase()) ||
        clip.channel_name.toLowerCase().includes(search.toLowerCase()) ||
        clip.description.toLowerCase().includes(search.toLowerCase()) ||
        clip.hashtags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));

      const matchCategory = selectedCategory === "ALL" || clip.category === selectedCategory;

      return matchSearch && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === "viral_score") return b.viral_score - a.viral_score;
      if (sortBy === "created_at") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return 0;
    });

  // Unique speakers count helper
  const uniqueSpeakers = Array.from(new Set(clips.map((c) => c.channel_name))).length;

  return (
    <div className="space-y-6" id="shorts-library-root">
      {/* Top statistics counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider block">Compiled Library</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-bold text-white font-mono">{clips.length}</span>
            <span className="text-xs text-slate-500">shorts</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider block">Tracked Channels</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-bold text-white font-mono">{uniqueSpeakers}</span>
            <span className="text-xs text-slate-500">speakers</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider block">Avg. Virality Score</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-bold text-yellow-400 font-mono">
              {clips.length > 0 ? Math.round(clips.reduce((sum, c) => sum + c.viral_score, 0) / clips.length) : 0}%
            </span>
            <span className="text-xs text-slate-500">highly viral</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider block">Subtitle Style Engine</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-[14px] font-bold text-emerald-400 font-mono truncate">Universal Active</span>
          </div>
        </div>
      </div>

      {/* Filter and controls line */}
      <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shorts by title, speaker channel, speech tags..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-yellow-500/80 transition-colors"
          />
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sorting */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-xs">
            <ListFilter size={13} className="text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-slate-300 font-medium focus:outline-none cursor-pointer"
            >
              <option value="viral_score">Max Virality</option>
              <option value="created_at">Latest Added</option>
            </select>
          </div>

          {/* Quick Clear Filter */}
          {(search || selectedCategory !== "ALL") && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("ALL");
              }}
              className="bg-slate-950 border border-slate-800/80 hover:border-slate-700 text-slate-400 hover:text-white px-3 py-1 text-xs rounded-xl transition-colors font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Category button lines */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setSelectedCategory("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
            selectedCategory === "ALL"
              ? "bg-yellow-500 text-slate-950 shadow shadow-yellow-500/10"
              : "bg-slate-900/50 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          All Categories
        </button>
        {Object.values(Category).map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedCategory === cat
                ? "bg-yellow-500 text-slate-950 shadow shadow-yellow-500/10"
                : "bg-slate-900/50 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Short clips */}
      {filteredClips.length === 0 ? (
        <div className="py-24 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
          <Search className="mx-auto text-slate-800 mb-2" size={36} />
          <p className="text-sm font-semibold text-slate-400">No matched results found</p>
          <p className="text-xs text-slate-600 mt-1">Try refining your keyword queries or choose a different category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClips.map((clip) => {
            // Determine border glow based on score
            const isMegaViral = clip.viral_score >= 95;

            return (
              <div
                key={clip.id}
                className={`bg-slate-900/30 border rounded-2xl overflow-hidden flex flex-col justify-between transition-all group duration-300 hover:-translate-y-1 hover:bg-slate-900/50 ${
                  isMegaViral ? "border-slate-800 hover:border-amber-500/50 shadow-sm" : "border-slate-800/80 hover:border-slate-700 hover:shadow-lg"
                }`}
                id={`clip-card-${clip.id}`}
              >
                {/* Thumb Visual Segment */}
                <div className="relative h-44 bg-slate-950 overflow-hidden flex items-center justify-center border-b border-slate-850">
                  {/* Subtle radial wallpaper gradient representing the audio profile */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.06)_0,transparent_100%)] z-0" />
                  
                  {/* Vertical phone boundary preview lines to simulate 9:16 layout inside block */}
                  <div className="w-24 h-full border-x border-slate-850/60 bg-slate-900/60 relative flex flex-col items-center justify-center z-10 px-1 text-center">
                    <div className="absolute top-2 w-1.5 h-1.5 rounded-full bg-slate-700" />
                    <Play size={18} className="text-yellow-400 bg-slate-950/90 border border-slate-800 h-8 w-8 rounded-full p-2 flex items-center justify-center shadow shadow-yellow-500/10 z-20 group-hover:scale-110 transition-all cursor-pointer" onClick={() => onOpenEditModal(clip)} />
                    <span className="text-[7px] text-slate-500 font-mono tracking-wide uppercase mt-2.5 truncate max-w-full">9:16 Preview</span>
                  </div>

                  {/* Viral Score Indicator Badge */}
                  <div className="absolute top-3 right-3 bg-slate-900/90 border border-slate-800 text-slate-200 text-[10px] px-2 py-1 rounded-lg backdrop-blur flex items-center gap-1.5 font-bold z-20 selection:bg-transparent">
                    <Flame size={12} className={isMegaViral ? "text-amber-500 fill-amber-500 animate-pulse" : "text-yellow-400"} />
                    <span>Viral Index: {clip.viral_score}%</span>
                  </div>

                  <span className="absolute bottom-3 left-3 bg-slate-900/95 text-slate-400 text-[10px] px-2 py-0.5 rounded border border-slate-850 uppercase font-mono tracking-wider z-20 font-semibold">
                    {clip.category}
                  </span>
                </div>

                {/* Meta details segment */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-bold text-sm text-slate-200 tracking-tight leading-normal group-hover:text-yellow-400 transition-colors">
                      {clip.title}
                    </h4>
                    
                    <span className="text-[11px] text-slate-400 font-semibold block mt-1 hover:text-slate-300">
                      Channel: {clip.channel_name}
                    </span>

                    <p className="text-xs text-slate-500 font-normal mt-2 leading-relaxed line-clamp-2">
                      {clip.description}
                    </p>
                  </div>

                  {/* Tags & Action Row */}
                  <div className="space-y-3 pt-3 border-t border-slate-800/60">
                    <div className="flex flex-wrap gap-1">
                      {clip.hashtags.map((tag) => (
                        <span key={tag} className="text-[10px] text-slate-500 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-900 selection:bg-transparent">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[9px] text-slate-600 font-mono flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(clip.created_at).toLocaleDateString()}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onOpenEditModal(clip)}
                          className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1"
                          id={`edit-clip-btn-${clip.id}`}
                        >
                          <Edit3 size={11} />
                          Preview & Customise
                        </button>

                        <button
                          onClick={() => onDeleteClip(clip.id)}
                          className="bg-slate-950 hover:bg-red-950/30 border border-slate-850 hover:border-red-900/50 text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
                          title="Delete clip"
                          id={`delete-clip-btn-${clip.id}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
