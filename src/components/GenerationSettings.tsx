import React, { useState } from "react";
import { Sliders, Clock, Type, Sparkles, Check, AlertTriangle, Settings2, CalendarRange } from "lucide-react";
import { Settings, CaptionStyle } from "../types";

interface GenerationSettingsProps {
  settings: Settings;
  onSaveSettings: (settings: Settings) => void;
}

export default function GenerationSettings({ settings, onSaveSettings }: GenerationSettingsProps) {
  const [shortsPerDay, setShortsPerDay] = useState(settings.shorts_per_day);
  const [duration, setDuration] = useState(settings.clip_duration);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(settings.caption_style);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    // Simulate save duration
    setTimeout(() => {
      onSaveSettings({
        shorts_per_day: shortsPerDay,
        clip_duration: duration,
        caption_style: captionStyle,
      });
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 800);
  };

  const styleCards = [
    {
      style: CaptionStyle.STYLE_A,
      name: "Bold Yellow Highlight",
      desc: "Large bold yellow capitals with full dark background shadow. Outstanding for fast-speaking motivation coaches.",
      preview: "HE NEVER STOPPED FIGHTING!",
      previewColor: "text-yellow-400 font-extrabold uppercase tracking-tight",
    },
    {
      style: CaptionStyle.STYLE_B,
      name: "TikTok Dynamic Pop",
      desc: "Compact green and red alternating words based on active pronunciation timestamps. Super high engagement.",
      preview: "Wait... This Changes EVERYTHING",
      previewColor: "text-green-400 font-bold",
    },
    {
      style: CaptionStyle.STYLE_C,
      name: "Minimalist Modern White",
      desc: "Smooth medium white subtitle cards with a semi-transparent blur back panel. Clean, cinematic, scientific speeches.",
      preview: "The universe is under no obligation.",
      previewColor: "text-white font-medium italic",
    },
  ];

  return (
    <div className="space-y-6" id="generation-settings-root">
      {/* Settings Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Settings2 size={120} className="text-yellow-400" />
        </div>
        <div className="max-w-xl">
          <span className="text-yellow-400 font-mono text-xs tracking-wider uppercase font-semibold bg-yellow-400/10 px-2.5 py-1 rounded-full">
            Pipeline Architect
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-3 font-sans">
            Daily Production Rules
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
            Govern your daily publishing scheduler. Set target counts, select optimal trimming duration bounds, and set visual caption presets for the speech translation compiler.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Basic Sliders & Controls */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 lg:col-span-1 space-y-6">
          <h3 className="font-semibold text-white text-base flex items-center gap-2">
            <Sliders size={18} className="text-yellow-500" />
            Control Parameters
          </h3>

          {/* Slider for volume */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Daily Shorts Goal
              </label>
              <span className="text-sm font-bold text-yellow-400 font-mono bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
                {shortsPerDay} shorts/day
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={shortsPerDay}
              onChange={(e) => setShortsPerDay(Number(e.target.value))}
              className="w-full accent-yellow-500 cursor-pointer"
              id="shorts-per-day-slider"
            />
            <div className="flex justify-between text-[10px] text-slate-600 font-mono">
              <span>1 short</span>
              <span>25 shorts</span>
              <span>50 shorts</span>
            </div>
            <p className="text-slate-500 text-[11px] leading-snug">
              Specifies the limit of video segments extracted and parsed down by our AI highlight engine during automatic nightly runs.
            </p>
          </div>

          {/* Clip Duration */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={14} className="text-slate-500" />
              Clip Duration Limit
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[30, 45, 60].map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setDuration(dur)}
                  className={`border rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    duration === dur
                      ? "bg-yellow-500/10 border-yellow-500/80 text-yellow-500"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400"
                  }`}
                  id={`duration-${dur}-btn`}
                >
                  <span className="text-lg font-bold font-mono">{dur}s</span>
                  <span className="text-[10px] opacity-75">Max Limit</span>
                </button>
              ))}
            </div>

            <p className="text-slate-500 text-[11px] leading-snug">
              Ideal length target window. Shorter segments (30s) are highly recommended for optimal TikTok viral recommendations algorithms.
            </p>
          </div>

          {/* Auto Process Alert */}
          <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex items-start gap-3">
            <CalendarRange size={20} className="text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-slate-200">Processing Scheduler</h4>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                Nightly automation executes systematically at <strong>04:00 AM UTC</strong>. Duplicate prevention filters are actively checking for previously extracted moments.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Caption Style Cards selection */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white text-base flex items-center gap-2">
              <Type size={18} className="text-yellow-500" />
              Default Subtitle Burn Styling
            </h3>
            <span className="bg-slate-950 text-slate-500 border border-slate-850 px-2.5 py-1 rounded text-xs font-mono">
              Auto-formatting
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
            {styleCards.map((card) => (
              <div
                key={card.style}
                onClick={() => setCaptionStyle(card.style)}
                className={`border rounded-xl p-4 cursor-pointer transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden ${
                  captionStyle === card.style
                    ? "bg-yellow-500/[0.04] border-yellow-500 text-slate-200 outline outline-1 outline-yellow-500/20"
                    : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400"
                }`}
                id={`style-card-${card.style}`}
              >
                {captionStyle === card.style && (
                  <div className="absolute top-0 right-0 p-1 bg-yellow-500 text-slate-950 rounded-bl-lg">
                    <Check size={12} className="stroke-[3]" />
                  </div>
                )}
                <div className="space-y-1.5 max-w-lg">
                  <h4 className="text-sm font-semibold text-slate-200">
                    {card.name}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                {/* Styled Visual Preview Box */}
                <div className="bg-slate-900 border border-slate-800/60 rounded-lg p-3 w-full md:w-52 shrink-0 flex items-center justify-center text-center select-none">
                  <span className={`${card.previewColor} text-xs tracking-normal`}>
                    {card.preview}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end gap-3">
            {saved && (
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 animate-fade-in">
                <Check size={14} className="stroke-[3]" />
                Changes committed!
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
              id="save-settings-btn"
            >
              <Sparkles size={16} />
              {saving ? "Committing..." : "Update Default Profiles"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
