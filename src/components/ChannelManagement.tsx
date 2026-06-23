import React, { useState } from "react";
import { Youtube, Plus, Trash2, Shield, Eye, ShieldAlert, Sparkles, Check, CheckCircle } from "lucide-react";
import { Channel, Category } from "../types";

interface ChannelManagementProps {
  channels: Channel[];
  onAddChannel: (name: string, url: string, category: Category) => void;
  onToggleChannel: (id: string) => void;
  onDeleteChannel: (id: string) => void;
}

export default function ChannelManagement({
  channels,
  onAddChannel,
  onToggleChannel,
  onDeleteChannel,
}: ChannelManagementProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<Category>(Category.MOTIVATION);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !url.trim()) {
      setError("Please fill out all fields.");
      return;
    }

    if (!url.toLowerCase().includes("youtube.com") && !url.toLowerCase().includes("youtu.be")) {
      setError("Please enter a valid YouTube channel or video URL.");
      return;
    }

    onAddChannel(name.trim(), url.trim(), category);
    setName("");
    setUrl("");
    setSuccess("Channel added successfully to auto-processing queue!");
    setTimeout(() => setSuccess(""), 4000);
  };

  // Predefined lists for easy demo onboarding
  const quickOnboard = [
    { name: "Steve Jobs", url: "https://youtube.com/@SteveJobs", cat: Category.ENTREPRENEURSHIP },
    { name: "Robin Sharma", url: "https://youtube.com/@RobinSharma", cat: Category.LEADERSHIP },
    { name: "Tony Robbins", url: "https://youtube.com/@TonyRobbins", cat: Category.MOTIVATION },
    { name: "Jay Shetty", url: "https://youtube.com/@JayShetty", cat: Category.SPIRITUALITY }
  ];

  return (
    <div className="space-y-6" id="channel-management-root">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Youtube size={120} className="text-red-500" />
        </div>
        <div className="max-w-xl">
          <span className="text-yellow-400 font-mono text-xs tracking-wider uppercase font-semibold bg-yellow-400/10 px-2.5 py-1 rounded-full">
            Autonomous Pipeline
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-3">
            Speaker Channels Queue
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
            Configure the channels and sources SpeakerShorts AI monitors. The system actively scans new video uploads, runs transcripts, and compiles daily shorts automatically.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 lg:col-span-1 space-y-5">
          <h3 className="font-semibold text-white text-base">Register Source Channel</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Speaker / Channel Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Andrew Huberman"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-yellow-500 transition-colors"
                id="speaker-name-input"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                YouTube URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="e.g., https://youtube.com/@HubermanLab"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-yellow-500 transition-colors"
                id="channel-url-input"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Default Segment Theme
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-yellow-500 transition-colors"
                id="channel-category-select"
              >
                {Object.values(Category).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="bg-red-950/30 border border-red-900/50 rounded-lg p-2.5 text-xs text-red-400 flex items-center gap-2">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-emerald-950/30 border border-emerald-900/50 rounded-lg p-2.5 text-xs text-emerald-400 flex items-center gap-2">
                <CheckCircle size={16} />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-400 active:translate-y-px text-slate-950 font-medium rounded-xl py-2.5 text-sm transition-all flex items-center justify-center gap-2"
              id="add-channel-submit-btn"
            >
              <Plus size={16} />
              Add to Active Queue
            </button>
          </form>

          {/* Direct Recommendations */}
          <div className="pt-2 border-t border-slate-800/80">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">
              Popular Speaker Channels:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {quickOnboard.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setName(item.name);
                    setUrl(item.url);
                    setCategory(item.cat);
                  }}
                  className="bg-slate-950 border border-slate-800/80 hover:border-slate-700/80 rounded-lg py-1.5 px-2.5 text-left transition-colors group flex items-center justify-between"
                  type="button"
                >
                  <span className="text-xs text-slate-400 truncate group-hover:text-yellow-400 font-medium">
                    {item.name}
                  </span>
                  <Sparkles size={10} className="text-slate-600 group-hover:text-yellow-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Active List */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white text-base">
              Active Registered Channels ({channels.length})
            </h3>
            <span className="text-slate-400 text-xs font-mono">
              Auto-sync enabled
            </span>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {channels.length === 0 ? (
              <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                <Youtube className="mx-auto text-slate-700 mb-2" size={32} />
                <p className="text-sm">No channels registered yet</p>
                <p className="text-xs text-slate-600 mt-1">Add a source channel to start processing.</p>
              </div>
            ) : (
              channels.map((channel) => (
                <div
                  key={channel.id}
                  className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-800 transition-colors"
                  id={`channel-${channel.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-rose-500">
                      <Youtube size={20} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-slate-200 truncate">
                          {channel.name}
                        </h4>
                        <span className="bg-slate-900 text-slate-400 border border-slate-850 px-2 py-0.5 rounded text-[10px] font-mono select-none">
                          {channel.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {channel.youtube_url}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-900 pt-2.5 md:pt-0">
                    <div className="flex flex-col text-left md:text-right">
                      <span className="text-slate-500 text-[10px] font-mono uppercase tracking-wider">
                        Shorts Generated
                      </span>
                      <strong className="text-xs text-slate-300">
                        {channel.processedCount} clips
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Active Toggle Toggle */}
                      <button
                        onClick={() => onToggleChannel(channel.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                          channel.active
                            ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/60 "
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}
                        id={`toggle-channel-${channel.id}`}
                      >
                        {channel.active ? "Active" : "Disabled"}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteChannel(channel.id)}
                        className="bg-slate-900/60 border border-slate-800 hover:border-red-900/60 text-slate-400 hover:text-red-400 p-2 rounded-lg transition-all"
                        id={`delete-channel-${channel.id}`}
                        title="Remove channel"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
