import React, { useState } from "react";
import { Calendar, LayoutGrid, CheckCircle, Sparkles, Copy, MessageSquare, RefreshCw, Smartphone, Eye, Check, RefreshCw as RotateCw } from "lucide-react";
import { Clip } from "../types";

interface SocialPlannerProps {
  clips: Clip[];
}

interface SocialPostDraft {
  youtube_title: string;
  youtube_description: string;
  tags_list: string;
  instagram_caption: string;
  linkedin_post: string;
  twitter_post: string;
}

export default function SocialPlanner({ clips }: SocialPlannerProps) {
  const [activeTab, setActiveTab] = useState<"calendar" | "overlay">("calendar");
  const [selectedClipId, setSelectedClipId] = useState<string>(clips[0]?.id || "");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Thumbnail cover layout overlay custom text attributes
  const [coverTitle, setCoverTitle] = useState("DO IT NOW");
  const [coverTheme, setCoverTheme] = useState("bg-yellow-500 text-slate-950 font-black");
  const [coverPosition, setCoverPosition] = useState("top-[40%]");

  // Static list for content calendar (Days of the week mapping clips)
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const [calendarAllocations, setCalendarAllocations] = useState<{ [day: string]: string }>({
    "Monday": clips[0]?.id || "",
    "Wednesday": clips[1]?.id || "",
    "Friday": clips[2]?.id || ""
  });

  const selectedClip = clips.find(c => c.id === selectedClipId) || clips[0];

  // Auto compile platform message package
  const generateSocialDraft = (clip: Clip | null): SocialPostDraft => {
    if (!clip) {
      return {
        youtube_title: "", youtube_description: "", tags_list: "",
        instagram_caption: "", linkedin_post: "", twitter_post: ""
      };
    }
    const cleanSpeaker = clip.channel_name;
    const cleanTags = clip.hashtags.map(t => `#${t}`).join(" ");

    return {
      youtube_title: clip.title.toUpperCase().slice(0, 50),
      youtube_description: `${clip.description}\n\nSpoken by: ${cleanSpeaker}\n\nProcessed with SpeakerShorts AI Speech Node. Like and subscribe for daily expert growth summaries.\n\n${cleanTags}`,
      tags_list: clip.hashtags.map(t => `${t}`).join(", "),
      instagram_caption: `🔥 "${clip.title}" - Essential wisdom from ${cleanSpeaker}. Watch this segment closely if you're working on establishing better habits and conquering daily loops.\n\n👇 Comment your thoughts below!\n\n${cleanTags} #growthmindset #shorts`,
      linkedin_post: `How can leaders and creators bypass daily cognitive resistance to drive high-impact results? \n\nIn this speech segment, ${cleanSpeaker} shares fundamental frameworks on focus and executive performance:\n\n💬 "${clip.description}"\n\nWhat are your key takeaways for structuring your week? Let's discuss.\n\n${cleanTags} #Leadership #Productivity`,
      twitter_post: `🚀 Stop waiting for perfect alignment to build your goals.\n\n${cleanSpeaker} breaks down the exact formula to bypass cognitive blocks and launch:\n\n"${clip.title}"\n\nFull speech highlights: ${cleanTags}`
    };
  };

  const drafts = generateSocialDraft(selectedClip);

  const handleCopy = (field: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleCalendarDragDrop = (day: string, clipId: string) => {
    setCalendarAllocations(prev => ({ ...prev, [day]: clipId }));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[74vh] overflow-hidden shadow-xl" id="social-planner-root">
      
      {/* Tab bar header */}
      <div className="bg-slate-950/60 p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-rose-500 to-red-400 flex items-center justify-center text-white shadow">
            <LayoutGrid size={17} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Social Media Suite & Content Planner
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">Module 10: Copy Package Generator, 7-Day Scheduler, Cover Editor</p>
          </div>
        </div>

        {/* Tab switch buttons */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "calendar" ? "bg-slate-800 text-yellow-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <Calendar size={13} />
            7-Day Content Calendar
          </button>
          
          <button
            onClick={() => setActiveTab("overlay")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "overlay" ? "bg-slate-800 text-yellow-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <Smartphone size={13} />
            Thumbnail Cover Overlay
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {activeTab === "calendar" ? (
          
          /* CONTENT CALENDAR & DETAILS VIEW */
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            
            {/* Left selector: Day allocations list */}
            <div className="w-full lg:w-80 bg-slate-950/20 border-b lg:border-b-0 lg:border-r border-slate-800/80 p-4 shrink-0 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">7-Day Planning Schedule</span>
                
                <div className="space-y-2.5">
                  {daysOfWeek.map(day => {
                    const matchedAlloc = clips.find(c => c.id === calendarAllocations[day]);
                    return (
                      <div
                        key={day}
                        className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-yellow-500">{day}</span>
                          <span className="text-[9px] font-mono text-slate-500 uppercase">Automation Spot</span>
                        </div>

                        <div>
                          {matchedAlloc ? (
                            <div className="flex items-center justify-between gap-2.5 bg-slate-900 border border-slate-850 px-2 py-1.5 rounded-lg">
                              <span className="text-[10.5px] text-white truncate font-medium flex-1">{matchedAlloc.title}</span>
                              <span className="text-[8px] bg-yellow-400/10 text-yellow-400 px-1.5 py-0.5 rounded uppercase font-bold text-nowrap select-none font-mono">
                                Score: {matchedAlloc.viral_score}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-600 italic block py-1.5">No speech segment scheduled</span>
                          )}
                        </div>

                        {/* Interactive Direct Assign Selector */}
                        <select
                          value={calendarAllocations[day] || ""}
                          onChange={(e) => handleCalendarDragDrop(day, e.target.value)}
                          className="w-full bg-slate-900 border border-slate-850 rounded-lg py-1 px-2.5 text-[10px] text-slate-400 focus:outline-none"
                        >
                          <option value="">-- Post Scheduled Clip --</option>
                          {clips.map(c => (
                            <option key={c.id} value={c.id}>{c.channel_name} - {c.title}</option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 mt-4">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[10.5px] text-slate-400 leading-normal">
                  💡 <strong>Direct Social Autoposting</strong> automatically uploads assigned segment clips to TikTok, YouTube Shorts, and Instagram Reels reels according to scheduled dates.
                </div>
              </div>
            </div>

            {/* Right details panel: Complete draft captions suite */}
            <div className="flex-1 p-5 overflow-y-auto space-y-5 flex flex-col justify-between bg-slate-950/10">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Active Generated Content Package</span>
                    <h3 className="font-bold text-base text-white">Speeches Social Drafts Suite</h3>
                  </div>

                  <select
                    value={selectedClipId}
                    onChange={(e) => setSelectedClipId(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-xs text-slate-200 focus:outline-none"
                  >
                    {clips.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                {selectedClip ? (
                  <div className="space-y-4">
                    {/* YouTube Shorts Box */}
                    <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-mono font-bold text-red-400 uppercase">📺 YouTube Shorts Metadata Package</span>
                        <button
                          onClick={() => handleCopy("yt", `${drafts.youtube_title}\n\n${drafts.youtube_description}`)}
                          className="text-slate-400 hover:text-white text-[10.5px] flex items-center gap-1 font-mono transition-all"
                        >
                          {copiedField === "yt" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                          {copiedField === "yt" ? "Copied" : "Copy Suite"}
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase">Optimized Viral Title (max 6 words)</label>
                          <input
                            type="text"
                            readOnly
                            value={drafts.youtube_title}
                            className="w-full bg-slate-950 border border-slate-850 rounded py-1 px-2.5 text-xs text-slate-350 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase">Social Descriptions Pack</label>
                          <textarea
                            rows={3}
                            readOnly
                            value={drafts.youtube_description}
                            className="w-full bg-slate-950 border border-slate-850 rounded py-1 px-2.5 text-xs text-slate-400 focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Instagram/TikTok Box */}
                    <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-mono font-bold text-pink-400 uppercase">📸 TikTok & Instagram Reels Caption</span>
                        <button
                          onClick={() => handleCopy("ig", drafts.instagram_caption)}
                          className="text-slate-400 hover:text-white text-[10.5px] flex items-center gap-1 font-mono transition-all"
                        >
                          {copiedField === "ig" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                          {copiedField === "ig" ? "Copied" : "Copy Caption"}
                        </button>
                      </div>

                      <textarea
                        rows={3}
                        readOnly
                        value={drafts.instagram_caption}
                        className="w-full bg-slate-950 border border-slate-850 rounded p-1.5 text-xs text-slate-400 focus:outline-none resize-none leading-relaxed"
                      />
                    </div>

                    {/* LinkedIn & Twitter package rows */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-mono font-bold text-cyan-400 uppercase">💼 LinkedIn Article Hook</span>
                          <button
                            onClick={() => handleCopy("li", drafts.linkedin_post)}
                            className="text-slate-500 hover:text-white text-[9px] font-mono"
                          >
                            {copiedField === "li" ? "Copied" : "Copy Post"}
                          </button>
                        </div>
                        <p className="text-[10.5px] text-slate-400 line-clamp-4 leading-relaxed italic">
                          {drafts.linkedin_post}
                        </p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-mono font-bold text-amber-400 uppercase">🐦 Twitter / X Thread Header</span>
                          <button
                            onClick={() => handleCopy("tw", drafts.twitter_post)}
                            className="text-slate-500 hover:text-white text-[9px] font-mono"
                          >
                            {copiedField === "tw" ? "Copied" : "Copy Tweet"}
                          </button>
                        </div>
                        <p className="text-[10.5px] text-slate-400 line-clamp-4 leading-relaxed italic">
                          {drafts.twitter_post}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No segment clips generated yet for compiling drafts.</p>
                )}
              </div>
            </div>

          </div>
        ) : (
          
          /* ACTIVE COVER PREVIEW & THUMBNAIL DESIGNER */
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-slate-950/10">
            
            {/* Left selector customizer settings bar */}
            <div className="w-full lg:w-80 bg-slate-950/20 border-b lg:border-b-0 lg:border-r border-slate-800/80 p-4 shrink-0 space-y-4 overflow-y-auto">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Overlay Custom Text</span>
                <input
                  type="text"
                  value={coverTitle}
                  onChange={(e) => setCoverTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-yellow-500"
                />
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Display Theme Type</span>
                <div className="space-y-1.5">
                  {[
                    { style: "bg-yellow-400 text-slate-950 font-black tracking-tighter uppercase", label: "Yellow TikTok Hype" },
                    { style: "bg-emerald-400 text-slate-950 font-extrabold uppercase", label: "Green Organic Pulse" },
                    { style: "bg-white text-slate-950 italic font-semibold tracking-wide", label: "Minimal White Editorial" },
                    { style: "bg-transparent border-2 border-red-500 text-red-500 font-bold", label: "Red Outline Alert" }
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={() => setCoverTheme(item.style)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
                        coverTheme === item.style ? "border-yellow-500 bg-slate-900" : "border-slate-800"
                      }`}
                    >
                      <span className={`px-1.5 py-0.5 text-[8px] rounded ${item.style}`}>DEMO</span>
                      <span className="text-slate-400 hover:text-white transition-colors">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Vertical Stage Position</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { pos: "top-[15%]", label: "Header" },
                    { pos: "top-[42%]", label: "Middle" },
                    { pos: "top-[78%]", label: "Footer" }
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={() => setCoverPosition(item.pos)}
                      className={`py-1 rounded text-[10px] font-semibold border ${
                        coverPosition === item.pos ? "border-yellow-500 bg-slate-900 text-yellow-400" : "border-slate-850 text-slate-400"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    alert("Draft thumbnail cover parameters generated successfully. This cover is burned in upon video delivery compilation export.");
                  }}
                  className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Save social cover package
                </button>
              </div>
            </div>

            {/* Right frame preview mockup frame */}
            <div className="flex-1 flex items-center justify-center p-6 bg-slate-950/40 relative">
              <div className="absolute top-4 left-4 text-[10px] text-slate-500 font-mono">
                🔍 cover_designer.png (Active Display Canvas)
              </div>
              
              {/* Virtual phone canvas container representing TikTok preview */}
              <div className="relative w-56 h-96 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between p-4 bg-[radial-gradient(ellipse_at_bottom,rgba(15,23,42,1)_0,rgba(2,6,23,1)_80%)]">
                
                {/* Active cover layout background simulation overlay */}
                <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center z-0 pointer-events-none">
                  <div className="text-[120px] select-none text-slate-800 opacity-5 pointer-events-none font-sans font-black">
                    BG
                  </div>
                </div>

                {/* Cover Designer Overlay burned on top */}
                <div className={`absolute left-4 right-4 z-20 text-center transition-all duration-300 ${coverPosition}`}>
                  <span className={`px-4.5 py-2.5 rounded-xl shadow-lg leading-tight uppercase text-center block max-w-full truncate ${coverTheme}`}>
                    {coverTitle || "DO IT NOW"}
                  </span>
                </div>

                {/* Dummy layout content details */}
                <div className="w-full text-left shrink-0 z-10 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] text-slate-500 font-mono font-semibold uppercase">{selectedClip?.channel_name || "Unknown"}</span>
                </div>

                <div className="w-full text-left shrink-0 z-10 space-y-1">
                  <strong className="text-white text-[10px] block truncate">{selectedClip?.title || "Draft Title"}</strong>
                  <p className="text-[9px] text-slate-400 block line-clamp-1 mt-0.5">{selectedClip?.description || "Draft Description text"}</p>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
