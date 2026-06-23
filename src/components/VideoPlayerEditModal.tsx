import React, { useState, useEffect, useRef } from "react";
import { X, Play, Pause, Save, RotateCcw, Volume2, Sparkles, Download, Plus, Trash2, Edit } from "lucide-react";
import { Clip, WordTimestamp, CaptionStyle } from "../types";

interface VideoPlayerEditModalProps {
  clip: Clip;
  onClose: () => void;
  onSave: (updatedClip: Clip) => void;
}

// Helper to extract YouTube video ID
const getYouTubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

export default function VideoPlayerEditModal({ clip, onClose, onSave }: VideoPlayerEditModalProps) {
  // Local state for clip attributes
  const [title, setTitle] = useState(clip.title);
  const [description, setDescription] = useState(clip.description);
  const [tagsStr, setTagsStr] = useState(clip.hashtags.join(", "));
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(clip.caption_style);
  const [broll, setBroll] = useState(clip.broll_enabled);
  const [musicTheme, setMusicTheme] = useState(clip.bg_music_theme);
  const [words, setWords] = useState<WordTimestamp[]>([...clip.words]);
  const [videoOpacity, setVideoOpacity] = useState<number>(75);

  // Simulated Media Player player ticks state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [iframeSeekTime, setIframeSeekTime] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // multiplier
  const playerInterval = useRef<any>(null);

  // Maximum duration based on timestamps in words list
  const maxVideoDuration = words.length > 0 ? Math.max(...words.map((w) => w.end)) + 1.5 : 30;

  // Active word detection
  const activeWordIndex = words.findIndex(
    (w) => currentTime >= w.start && currentTime <= w.end
  );

  // Simulated sound oscillator
  const audioContextRef = useRef<AudioContext | null>(null);

  // Run timing interval loop for playing subtitles
  useEffect(() => {
    if (isPlaying) {
      const step = 0.05; // 50ms ticks
      playerInterval.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= maxVideoDuration) {
            return 0; // loop back
          }
          return prev + step * playbackSpeed;
        });
      }, 50);
    } else {
      if (playerInterval.current) clearInterval(playerInterval.current);
    }

    return () => {
      if (playerInterval.current) clearInterval(playerInterval.current);
    };
  }, [isPlaying, maxVideoDuration, playbackSpeed]);

  // Click handler to position seek bar
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(Number(e.target.value));
  };

  // Subtitle custom edit change
  const handleWordChange = (index: number, field: keyof WordTimestamp, value: any) => {
    const updated = [...words];
    if (field === "word") {
      updated[index].word = value;
    } else {
      updated[index][field] = Number(value);
    }
    setWords(updated);
  };

  // Add word row helper
  const handleAddWord = () => {
    const lastWordEnd = words.length > 0 ? words[words.length - 1].end : 0;
    const newWord: WordTimestamp = {
      word: "NewWord",
      start: lastWordEnd + 0.2,
      end: lastWordEnd + 0.8,
    };
    setWords([...words, newWord]);
  };

  // Delete word row
  const handleDeleteWord = (index: number) => {
    const updated = words.filter((_, i) => i !== index);
    setWords(updated);
  };

  const handleSave = () => {
    const parsedTags = tagsStr
      .split(",")
      .map((t) => t.trim().replace("#", ""))
      .filter((t) => t.length > 0);

    onSave({
      ...clip,
      title,
      description,
      hashtags: parsedTags,
      caption_style: captionStyle,
      broll_enabled: broll,
      bg_music_theme: musicTheme,
      words,
    });
  };

  // Format timestamp helper
  const formatTime = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${min}:${sec < 10 ? "0" : ""}${sec}.${ms}`;
  };

  const youtubeId = getYouTubeId(clip.source_video_url);
  const iframeSrc = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?start=${Math.floor(clip.start_time + iframeSeekTime)}&autoplay=${isPlaying ? 1 : 0}&mute=1&controls=0&showinfo=0&rel=0&loop=1&playlist=${youtubeId}&modestbranding=1&enablejsapi=1&iv_load_policy=3`
    : "";

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[90vh] lg:h-[80vh] flex flex-col overflow-hidden shadow-2xl animate-scale-up" id="player-modal-container">
        {/* Header bar */}
        <div className="border-b border-slate-800 p-4 flex items-center justify-between shrink-0 bg-slate-950/50">
          <div className="space-y-0.5">
            <span className="text-[10px] bg-yellow-400/10 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded uppercase font-semibold font-mono tracking-wider">
              Studio Workspace
            </span>
            <h3 className="font-bold text-base text-white truncate max-w-lg">
              Fine-tuning: {clip.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-900 border border-slate-800 p-1.5 rounded-lg transition-colors cursor-pointer"
            id="modal-close-btn"
          >
            <X size={16} />
          </button>
        </div>

        {/* Workspace body */}
        <div className="flex-1 overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row">
          
          {/* LEFT: 9:16 Simulating Video Player Screen */}
          <div className="w-full lg:w-96 p-4 border-b lg:border-b-0 lg:border-r border-slate-850 bg-slate-950 flex flex-col items-center justify-center shrink-0">
            
            {/* The 9:16 phone canvas frame representation */}
            <div className="relative w-64 h-[26rem] bg-slate-950 rounded-3xl border border-slate-805 shadow-inner overflow-hidden flex flex-col items-center justify-between p-4">
              
              {/* Real original YouTube visuals embedded in background wrapper */}
              <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none rounded-3xl" style={{ opacity: videoOpacity / 100 }}>
                {youtubeId ? (
                  <iframe
                    key={`${youtubeId}-${iframeSeekTime}-${isPlaying}`}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340%] h-[120%] max-w-none pointer-events-none"
                    src={iframeSrc}
                    allow="autoplay; encrypted-media"
                    title="YouTube Video Visuals Backdrop"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-900" style={{ backgroundImage: "radial-gradient(ellipse_at_bottom,rgba(15,23,42,1)_0,rgba(2,6,23,1)_80%)" }} />
                )}
                {/* Visual grading mask */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-slate-950/70 z-10" />
              </div>

              {/* Phone Camera Notch notch representation */}
              <div className="absolute top-2 w-12 h-4 rounded-full bg-slate-950 z-20 flex items-center justify-center gap-1.5 px-3">
                <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                <div className="w-3 h-1 bg-slate-800 rounded-full" />
              </div>

              {/* Speaker Label */}
              <div className="absolute top-8 left-4 text-[10px] text-white font-semibold uppercase font-mono tracking-widest z-20 flex items-center gap-1 bg-slate-950/60 px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {clip.channel_name}
              </div>

              {/* Watermark Logo */}
              <div className="absolute top-8 right-4 text-[9px] text-yellow-500 font-bold tracking-wider uppercase bg-slate-950/75 border border-yellow-500/25 px-1.5 py-0.5 rounded-full z-20 font-mono backdrop-blur-sm">
                InsightVault
              </div>

              {/* MIDDLE STAGE: Active Subtitles burned output simulation with styles of caption enums. */}
              <div className="w-full flex-1 flex flex-col items-center justify-center text-center px-4 relative z-20">
                
                {/* Simulated B-Roll Flash overlay */}
                {broll && (isPlaying) && (Math.floor(currentTime) % 4 === 0) && (
                  <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center z-10 pointer-events-none border border-yellow-500/20 animate-pulse">
                    <span className="text-[10px] text-yellow-400 font-mono tracking-widest uppercase bg-slate-950 border border-slate-800 px-2 py-1 rounded">
                      🎬 [B-ROLL Overlay Active]
                    </span>
                  </div>
                )}

                {/* Captions Rendering based on state */}
                <div className="transition-all duration-150 py-4 max-w-full">
                  {words.length === 0 ? (
                    <span className="text-slate-600 text-[11px] font-mono select-none">No active words rendered</span>
                  ) : activeWordIndex !== -1 ? (
                    <div className="space-y-3">
                      {/* Active styled word display based on enums */}
                      {captionStyle === CaptionStyle.STYLE_A && (
                        <span className="text-2xl font-extrabold text-yellow-500 tracking-tighter uppercase leading-normal drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] bg-slate-950/40 px-3 py-1.5 rounded-xl border border-slate-800">
                          {words[activeWordIndex].word}
                        </span>
                      )}

                      {captionStyle === CaptionStyle.STYLE_B && (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs text-slate-500 font-mono">In Sync</span>
                          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-green-500 text-transparent bg-clip-text uppercase tracking-tight scale-105 transition-transform">
                            {words[activeWordIndex].word}
                          </span>
                        </div>
                      )}

                      {captionStyle === CaptionStyle.STYLE_C && (
                        <span className="text-base font-normal tracking-wide italic text-slate-100 max-w-[180px] bg-black/40 backdrop-blur-md border border-white/5 py-1 px-3.5 rounded-full block">
                          {words[activeWordIndex].word}
                        </span>
                      )}
                    </div>
                  ) : (
                    /* Display full neighboring caption context on silence */
                    <p className="text-slate-500 text-xs tracking-wide max-w-[170px] leading-relaxed select-none">
                      ... seeking continuous voice signals ...
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Details (User profile handle overlay representation like TikTok) */}
              <div className="w-full space-y-2 pb-2 shrink-0 z-20">
                <div className="text-left">
                  <span className="text-xs font-bold text-white block">@{clip.channel_name.toLowerCase().replace(/\s/g, "")}</span>
                  <p className="text-[10px] text-slate-400 block line-clamp-2 mt-0.5">{description}</p>
                  <span className="text-[9px] text-yellow-400 block mt-1 font-mono">
                    {clip.hashtags.map(t => `#${t}`).join(" ")}
                  </span>
                </div>

                {/* Music theme notation */}
                <div className="flex items-center gap-1.5 bg-slate-950/40 border border-slate-850 rounded px-2 py-1 text-[9px] text-slate-400">
                  <Volume2 size={10} className="text-yellow-400 shrink-0" />
                  <span className="truncate font-mono">Background Audio: {musicTheme}</span>
                </div>
              </div>
            </div>

            {/* Simulated Player Controls underneath */}
            <div className="w-full mt-4 space-y-3 px-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500 font-mono w-8 shrink-0">{formatTime(currentTime)}</span>
                
                <input
                  type="range"
                  min="0"
                  max={maxVideoDuration}
                  step="0.01"
                  value={currentTime}
                  onChange={handleSeek}
                  onMouseUp={() => setIframeSeekTime(currentTime)}
                  onTouchEnd={() => setIframeSeekTime(currentTime)}
                  className="flex-1 accent-yellow-400 cursor-pointer h-1.5 rounded-full"
                />

                <span className="text-[10px] text-slate-500 font-mono w-8 shrink-0">{formatTime(maxVideoDuration)}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setIsPlaying(!isPlaying);
                      setIframeSeekTime(currentTime);
                    }}
                    className="p-1.5 rounded bg-slate-900 border border-slate-800 text-yellow-500 hover:text-yellow-400 transition-colors"
                  >
                    {isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                  </button>

                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                      setIframeSeekTime(0);
                    }}
                    className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                    title="Reset playback"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                  <span>Speed:</span>
                  {[0.5, 1, 1.5].map((sp) => (
                    <button
                      key={sp}
                      onClick={() => setPlaybackSpeed(sp)}
                      className={`px-1 rounded ${playbackSpeed === sp ? "bg-yellow-400/20 text-yellow-400 font-bold" : "hover:text-white"}`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT VIEW: Metadata Re-editor & Subtitle Words Grid Timeline */}
          <div className="flex-1 p-5 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              
              {/* Tabs: Metadata config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Short Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Social Hashtags (Comma list)</label>
                  <input
                    type="text"
                    value={tagsStr}
                    onChange={(e) => setTagsStr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-350 focus:outline-none focus:border-yellow-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Social Description Text</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-yellow-500 resize-none font-sans"
                />
              </div>

              {/* Clip Style Customizers */}
              <div className="grid grid-cols-3 gap-3 pt-2.5 border-t border-slate-850">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Caption Theme</label>
                  <select
                    value={captionStyle}
                    onChange={(e) => setCaptionStyle(e.target.value as CaptionStyle)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1 px-2.5 text-xs text-slate-300 focus:outline-none focus:border-yellow-500 cursor-pointer"
                  >
                    <option value={CaptionStyle.STYLE_A}>Style A: Bold Yellow</option>
                    <option value={CaptionStyle.STYLE_B}>Style B: TikTok Pop</option>
                    <option value={CaptionStyle.STYLE_C}>Style C: Minimal White</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Simulated B-Roll</label>
                  <select
                    value={broll ? "true" : "false"}
                    onChange={(e) => setBroll(e.target.value === "true")}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1 px-2.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="false">Disabled</option>
                    <option value="true">Interactive Overlay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Ambient Music</label>
                  <select
                    value={musicTheme}
                    onChange={(e) => setMusicTheme(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1 px-2.5 text-xs text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value="ambient_inspiring">Ambient Inspiring</option>
                    <option value="cinematic_drums">Heavy Cinematic Drums</option>
                    <option value="lofi_focus">Lofi Focus Calm</option>
                    <option value="synthetic_piano">Solo Classical Piano</option>
                  </select>
                </div>
              </div>

              {/* Video Opacity Selector */}
              <div className="bg-slate-950/40 border border-slate-850/60 p-3 rounded-xl flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-white block font-sans">Visual Background Opacity</span>
                  <span className="text-[10px] text-slate-500 block font-sans">Set the visibility of the original YouTube video behind subtitles</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
                  <select
                    value={videoOpacity}
                    onChange={(e) => setVideoOpacity(Number(e.target.value))}
                    className="bg-transparent text-slate-300 font-medium focus:outline-none cursor-pointer text-xs font-mono"
                  >
                    <option value={10}>10% (Subtle Backdrop)</option>
                    <option value={30}>30% (Moody Contrast)</option>
                    <option value={50}>50% (Medium Focus)</option>
                    <option value={75}>75% (High Contrast - Rec)</option>
                    <option value={100}>100% (Solid Visuals)</option>
                  </select>
                </div>
              </div>

              {/* Interactive Timestamp Subtitle editor */}
              <div className="space-y-2 pt-3 border-t border-slate-850">
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <h4 className="text-xs font-semibold text-white">Word-by-word Timeline Subtitles ({words.length})</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Edit words spelling and adjust active timestamps in seconds.</p>
                  </div>

                  <button
                    onClick={handleAddWord}
                    className="bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-slate-950 transition-colors border border-yellow-500/20 text-[10px] font-mono px-2 py-1 rounded flex items-center gap-1 cursor-pointer"
                    type="button"
                    id="add-word-btn"
                  >
                    <Plus size={10} />
                    Insert Word
                  </button>
                </div>

                {/* Subtitle Words scroll area */}
                <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-3 max-h-[150px] overflow-y-auto space-y-2 pr-1">
                  {words.map((wordObj, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-12 gap-2 items-center rounded-lg p-1.5 transition-colors ${
                        activeWordIndex === i ? "bg-yellow-500/[0.04] border border-yellow-500/15" : "border border-transparent"
                      }`}
                      id={`word-row-${i}`}
                    >
                      {/* Number Index */}
                      <span className="col-span-1 text-[10px] text-slate-600 font-mono text-center">
                        {i + 1}
                      </span>

                      {/* Word text */}
                      <div className="col-span-5 relative">
                        {activeWordIndex === i && (
                          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 bg-yellow-400 rounded-full animate-ping" />
                        )}
                        <input
                          type="text"
                          value={wordObj.word}
                          onChange={(e) => handleWordChange(i, "word", e.target.value)}
                          className={`w-full bg-slate-900 border border-slate-800 rounded py-1 px-2.5 text-xs text-slate-100 ${
                            activeWordIndex === i ? "border-yellow-500/50" : ""
                          }`}
                        />
                      </div>

                      {/* Start Sec */}
                      <div className="col-span-2.5 flex items-center gap-1">
                        <span className="text-[9px] font-mono text-slate-500">In:</span>
                        <input
                          type="number"
                          step="0.05"
                          value={wordObj.start}
                          onChange={(e) => handleWordChange(i, "start", e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded py-0.5 px-1.5 text-xs text-slate-300 font-mono"
                        />
                      </div>

                      {/* End Sec */}
                      <div className="col-span-2.5 flex items-center gap-1">
                        <span className="text-[9px] font-mono text-slate-500">Out:</span>
                        <input
                          type="number"
                          step="0.05"
                          value={wordObj.end}
                          onChange={(e) => handleWordChange(i, "end", e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded py-0.5 px-1.5 text-xs text-slate-300 font-mono"
                        />
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteWord(i)}
                        className="col-span-1 text-slate-600 hover:text-red-400 p-1 rounded-md transition-colors text-center"
                        title="Delete Word"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Modal Action rows */}
            <div className="pt-4 border-t border-slate-850 flex items-center justify-between bg-slate-900/40 p-3 rounded-b-xl shrink-0">
              
              <button
                onClick={() => {
                  alert(`Successfully downloaded high-fidelity short "${title}" to local system as MP4 vertical format!\nBurned with: ${captionStyle}`);
                }}
                className="bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white px-4 py-2 text-xs rounded-xl transition-all flex items-center gap-1.5"
                type="button"
                id="modal-download-sim-btn"
              >
                <Download size={13} />
                Download Rendered MP4
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="bg-transparent hover:bg-slate-850 text-slate-400 hover:text-white text-xs px-4 py-2 rounded-xl transition-colors"
                  type="button"
                >
                  Discard
                </button>

                <button
                  onClick={handleSave}
                  className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-semibold px-5 py-2 rounded-xl transition-all flex items-center gap-1.5"
                  id="modal-commit-save-btn"
                >
                  <Save size={13} />
                  Save Changes
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
