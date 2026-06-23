import React, { useState } from "react";
import { MessageSquare, BookOpen, User, Sparkles, Send, BrainCircuit, ArrowRight, Play, CheckCircle, ShieldAlert, Award, RefreshCw, Layers } from "lucide-react";
import { Clip, Category } from "../types";

interface AIEngineHubProps {
  clips: Clip[];
  onOpenEditModal: (clip: Clip) => void;
}

interface Message {
  sender: "user" | "ai";
  text: string;
  suggestedClips?: Clip[];
  quote?: { text: string; speaker: string };
  timestamp: string;
}

interface CourseModule {
  id: string;
  title: string;
  duration: string;
  summary: string;
  lesson_text: string;
  inspiration_quote: string;
  suggested_clip_id?: string;
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
}

export default function AIEngineHub({ clips, onOpenEditModal }: AIEngineHubProps) {
  const [activeTab, setActiveTab] = useState<"tutor" | "courses">("tutor");
  
  // Tutor chatbot state
  const [selectedSpeaker, setSelectedSpeaker] = useState("David Goggins");
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Welcome! I am your AI Speech Intelligence assistant. Choose an expert speech persona on the top left, and ask me any question about their concepts, habits, or quotes. I will extract lessons alongside relevant speech highlights immediately.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Course Builder states
  const [courseCategory, setCourseCategory] = useState<Category>(Category.DISCIPLINE);
  const [courseGoal, setCourseGoal] = useState("Mastering Morning Mindset & Procrastination Hacks");
  const [isBuildingCourse, setIsBuildingCourse] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState<CourseModule[] | null>(null);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [modId: string]: number }>({});
  const [showExplanation, setShowExplanation] = useState<{ [modId: string]: boolean }>({});

  // Preset quick reference prompts
  const quickPrompts: { [key: string]: string[] } = {
    "David Goggins": [
      "What does discipline mean according to Goggins?",
      "Tell me about the 40% mental barrier.",
      "How to build an uncompromising growth mindset?"
    ],
    "Simon Sinek": [
      "What is the Golden Circle, and why does 'Why' matter?",
      "How do exceptional leaders inspire ultimate loyalty?",
      "Can you explain Simon's concept of infinite games?"
    ],
    "Mel Robbins": [
      "How does the 5-Second Rule hack my brain?",
      "How can I defeat procrastination tomorrow morning?",
      "Describe the science behind Mel's habit rules."
    ],
    "General": [
      "What does success mean across all listed speeches?",
      "Compare Sinek on trust vs Robbins on focus.",
      "List leading quotes on entrepreneurial productivity."
    ]
  };

  // Helper matching clips with search words
  const getRelevantClips = (query: string, speakerName: string): Clip[] => {
    const term = query.toLowerCase();
    return clips.filter(c => {
      const isAltSpeaker = c.channel_name.toLowerCase().includes(speakerName.toLowerCase());
      const hasWord = c.title.toLowerCase().includes(term) || c.description.toLowerCase().includes(term) || c.hashtags.some(t => t.toLowerCase().includes(term));
      return isAltSpeaker || hasWord;
    }).slice(0, 2);
  };

  const handleTutorSubmit = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Append User message
    const userMsg: Message = {
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    // Call API Route proxy
    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: textToSend,
          speaker: selectedSpeaker
        })
      });
      const data = await res.json();
      
      const relevantClips = getRelevantClips(textToSend, selectedSpeaker);

      setMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text: data.answer || "I parsed that wisdom statement nicely. Here are leading insights aligned with the speech logs.",
          quote: data.quote || undefined,
          suggestedClips: relevantClips.length > 0 ? relevantClips : clips.slice(0, 1),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (e) {
      console.error(e);
      // Fallback response with offline matching
      setTimeout(() => {
        const matchingClips = getRelevantClips(textToSend, selectedSpeaker);
        let textReply = `According to ${selectedSpeaker}'s speeches, true transformation comes from immediate, targeted action. `;
        let quoteReply = undefined;

        if (selectedSpeaker === "David Goggins") {
          textReply += "Comfort is a beautiful lie. The moment your brain starts whining and asking to quit, you are only at 40% of what's possible inside you. That is where mental calluses are formed.";
          quoteReply = { text: "Comfort is the zone of death. True growth resides on the other side of struggle.", speaker: "David Goggins" };
        } else if (selectedSpeaker === "Simon Sinek") {
          textReply += "Leaders who inspire start in the center—the 'Why'. Every company knows what they do, but only the extraordinary ones communicate from the inside out to forge authentic bonds.";
          quoteReply = { text: "People don't buy what you do; they buy why you do it.", speaker: "Simon Sinek" };
        } else {
          textReply += "An impulse to act on a strategic target lasts five short seconds. Your prefrontal cortex will immediately step in to secure your safety and kill the idea if you do not launch physically.";
          quoteReply = { text: "If you have an impulse to act on a goal, you must physically move within 5 seconds.", speaker: "Mel Robbins" };
        }

        setMessages(prev => [
          ...prev,
          {
            sender: "ai",
            text: textReply,
            quote: quoteReply,
            suggestedClips: matchingClips.length > 0 ? matchingClips : clips.slice(0, 1),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }, 800);
    } finally {
      setIsTyping(false);
    }
  };

  // Automated Course Builder logic
  const handleBuildCourse = async () => {
    setIsBuildingCourse(true);
    setGeneratedCourse(null);
    setCompletedModules([]);
    setSelectedAnswers({});
    setShowExplanation({});

    try {
      const res = await fetch("/api/ai-course-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: courseCategory, topic: courseGoal })
      });
      const data = await res.json();
      
      if (data && Array.isArray(data.modules)) {
        setGeneratedCourse(data.modules);
      } else {
        throw new Error("Invalid structure returned");
      }
    } catch (err) {
      console.warn("Course generation fallback to local heuristic engine...", err);
      // Construct beautiful mock interactive course content
      setTimeout(() => {
        const fallbacks: CourseModule[] = [
          {
            id: "mod_1",
            title: "Lesson 1: Deconstructing the Mental Barrier",
            duration: "10 mins",
            summary: "Learn to identify internal resistance, the comfort loop, and how to push through physical exhaustion constraints.",
            lesson_text: "Our brains are wired for survival and energy preservation. Whenever you undertake a genuinely difficult challenge, your inner safety-alarm sounds off. The secret is acknowledging this voice as purely a temporary signal, rather than an absolute limit. By systematically exposing your nervous system to calculated friction, you start calling your mind to attention.",
            inspiration_quote: "The only limit is the one you agree to hold inside.",
            suggested_clip_id: clips.find(c => c.category === courseCategory)?.id || clips[0]?.id,
            quiz: {
              question: "What actually happens when your mind tells you that you are completely exhausted?",
              options: [
                "You have fully reached your physical capacity limit.",
                "You have reached approximately 40% of your actual capability.",
                "Your glycogen reserves are completed depleted.",
                "You must stop immediately to prevent mental crash."
              ],
              answerIndex: 1,
              explanation: "Based on the 40% rule of speech analysis, the first physical alarm signals only the initial threshold of resistance. Your reserve strength is still 60% intact inside the tank."
            }
          },
          {
            id: "mod_2",
            title: "Lesson 2: Forging Micro-Movements & Immediate Actions",
            duration: "15 mins",
            summary: "Examine how timing hesitation ruins creative strategic plans, and master countdown anchors.",
            lesson_text: "Hesitation is the gap where fear breeds. In less than 5 seconds, your mind builds justification excuses. By utilizing countdown hacks (like the classical 5-4-3-2-1), you bypass logical resistance and trigger rapid motor triggers. Immediate movement anchors the physical body into forward momentum, creating a clean chemical shift in decision-making.",
            inspiration_quote: "Action must precede perfect clarity.",
            suggested_clip_id: clips[1]?.id || clips[0]?.id,
            quiz: {
              question: "What is the primary role of the 5-4-3-2-1 countdown sequence?",
              options: [
                "It serves as a meditation timer.",
                "It temporarily overrides brain hesitation and triggers prefrontal motor action.",
                "It increases physiological heart rate.",
                "It ranks goal complexity levels."
              ],
              answerIndex: 1,
              explanation: "The mechanical count-down interrupts cognitive loops of doubt, freeing your prefrontal cortex to act directly."
            }
          }
        ];
        setGeneratedCourse(fallbacks);
      }, 1200);
    } finally {
      setIsBuildingCourse(false);
    }
  };

  const answerQuiz = (modId: string, optIndex: number, correctIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [modId]: optIndex }));
    setShowExplanation(prev => ({ ...prev, [modId]: true }));
    if (optIndex === correctIdx) {
      if (!completedModules.includes(modId)) {
        setCompletedModules(prev => [...prev, modId]);
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[74vh] overflow-hidden shadow-xl" id="ai-hub-root">
      
      {/* Top Header section */}
      <div className="bg-slate-950/60 p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-yellow-500 to-amber-400 flex items-center justify-center text-slate-950 font-bold shadow">
            <BrainCircuit size={17} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Speeches AI Intelligence Suite
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">Module 7, 8 & 9: Wisdom Mining, Graph mapping, AI Tutor</p>
          </div>
        </div>

        {/* Tab switch buttons */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab("tutor")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "tutor" ? "bg-slate-800 text-yellow-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <MessageSquare size={13} />
            AI Wisdom Tutor
          </button>
          
          <button
            onClick={() => setActiveTab("courses")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "courses" ? "bg-slate-800 text-yellow-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <BookOpen size={13} />
            AI Course Builder
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === "tutor" ? (
          
          /* TUTOR CHAT MODULE */
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            
            {/* Left selector sidebar: Persona list */}
            <div className="w-full lg:w-56 bg-slate-950/20 border-b lg:border-b-0 lg:border-r border-slate-800/80 p-4 flex flex-col shrink-0">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2.5">Expert Speeches</span>
              <div className="space-y-1.5 flex flex-row lg:flex-col gap-1.5 lg:gap-0 overflow-x-auto lg:overflow-x-visible pb-2.5 lg:pb-0">
                {["David Goggins", "Simon Sinek", "Mel Robbins", "General"].map(name => (
                  <button
                    key={name}
                    onClick={() => setSelectedSpeaker(name)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all text-nowrap cursor-pointer ${
                      selectedSpeaker === name
                        ? "bg-slate-950 text-yellow-400 border border-slate-800"
                        : "text-slate-400 hover:text-white hover:bg-slate-900/30"
                    }`}
                  >
                    <User size={13} className={selectedSpeaker === name ? "text-yellow-400" : "text-slate-500"} />
                    {name}
                  </button>
                ))}
              </div>

              {/* Quick reference advice bullets */}
              <div className="mt-4 pt-4 border-t border-slate-800/80 hidden lg:block">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Recommended Queries</span>
                <div className="space-y-1.5">
                  {quickPrompts[selectedSpeaker]?.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleTutorSubmit(prompt)}
                      className="w-full text-left bg-slate-950/40 border border-slate-800/60 hover:border-yellow-500/30 p-2 rounded-lg text-[10px] text-slate-400 hover:text-white leading-relaxed transition-all cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Chat flow thread */}
            <div className="flex-1 flex flex-col bg-slate-950/10 justify-between overflow-hidden">
              {/* Message scroll list */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono mb-1">
                      <span>{msg.sender === "user" ? "You" : `${selectedSpeaker} AI Coach`}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed border ${
                        msg.sender === "user"
                          ? "bg-yellow-500 text-slate-950 border-yellow-600 font-medium"
                          : "bg-slate-950 text-slate-300 border-slate-800"
                      }`}
                    >
                      <p>{msg.text}</p>

                      {/* Optional matched quote extracted */}
                      {msg.quote && (
                        <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-yellow-400/90 italic flex flex-col gap-1">
                          <p>"{msg.quote.text}"</p>
                          <span className="text-[9px] font-mono font-semibold uppercase text-slate-500">- Wisdom Mining Key Extract</span>
                        </div>
                      )}

                      {/* Micro-suggested clips widget */}
                      {msg.suggestedClips && msg.suggestedClips.length > 0 && (
                        <div className="mt-3.5 pt-3 border-t border-slate-800/80 space-y-2">
                          <span className="block text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                            🚀 Related Clips in Speech Database:
                          </span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {msg.suggestedClips.map(clip => (
                              <div
                                key={clip.id}
                                className="bg-slate-900 border border-slate-850 rounded-xl p-2.5 flex flex-col justify-between gap-2"
                              >
                                <div>
                                  <span className="text-[9px] bg-yellow-400/10 text-yellow-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase block w-max">
                                    {clip.category}
                                  </span>
                                  <h4 className="font-semibold text-[11px] text-white truncate mt-1">
                                    {clip.title}
                                  </h4>
                                  <p className="text-[9.5px] text-slate-500 line-clamp-1 mt-0.5">
                                    {clip.description}
                                  </p>
                                </div>

                                <button
                                  onClick={() => onOpenEditModal(clip)}
                                  className="w-full bg-slate-950 hover:bg-slate-850 hover:text-white border border-slate-800 py-1 text-[9.5px] rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer font-medium"
                                  type="button"
                                >
                                  <Play size={8} fill="currentColor" />
                                  Watch Short ({clip.end_time - clip.start_time}s)
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex flex-col items-start">
                    <span className="text-[9px] text-slate-500 font-mono mb-1">Synthesizing speech principles...</span>
                    <div className="bg-slate-950/50 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-500 flex items-center gap-2">
                      <RefreshCw size={11} className="animate-spin text-yellow-500" />
                      <span>Thinking deeply about {selectedSpeaker}'s speeches</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 border-t border-slate-800 bg-slate-950/40 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleTutorSubmit(inputVal);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder={`Ask: What did ${selectedSpeaker} say about focus / discipline?`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-yellow-500"
                  />
                  <button
                    type="submit"
                    className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 p-2 rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center"
                  >
                    <Send size={14} />
                  </button>
                </form>
              </div>
            </div>

          </div>
        ) : (
          
          /* COURSE BUILDER MODULE */
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            
            {/* Left selector sidebar: Course objective input */}
            <div className="w-full lg:w-64 bg-slate-950/20 border-b lg:border-b-0 lg:border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                    Course Discipline Pillar
                  </label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value as Category)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none"
                  >
                    {Object.values(Category).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                    Subject & Learning Objective
                  </label>
                  <textarea
                    rows={3}
                    value={courseGoal}
                    onChange={(e) => setCourseGoal(e.target.value)}
                    placeholder="e.g., Master procrastination, compile habits strategy modules"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-yellow-500 resize-none leading-normal"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={handleBuildCourse}
                  disabled={isBuildingCourse}
                  className="w-full bg-yellow-500 hover:bg-yellow-400 active:translate-y-px text-slate-950 font-bold rounded-xl py-2.5 text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  {isBuildingCourse ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" />
                      Weaving Lessons...
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} fill="currentColor" />
                      Build Intelligent Course
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Scroll Panel for generated Course modules */}
            <div className="flex-1 bg-slate-950/10 p-4 overflow-y-auto">
              {!generatedCourse ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
                  <BookOpen size={40} className="text-slate-700 mb-3" />
                  <h3 className="text-sm font-bold text-white mb-1">Begin Curriculum Generation</h3>
                  <p className="text-[11.5px] text-slate-500 leading-relaxed">
                    Choose a discipline pillar and your specific professional target topic on the left. The compiler parses the transcripts database to construct individual lessons, reflection questions, and flashcard quizzes.
                  </p>
                </div>
              ) : (
                <div className="space-y-6 max-w-2xl mx-auto pb-4">
                  {/* Progress Header badge */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Award size={16} className="text-yellow-400" />
                      <span className="text-xs font-bold text-white">Course Syllabus Built Successfully</span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="text-slate-500">Completed Lessons:</span>
                      <span className="bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded font-bold border border-yellow-500/10">
                        {completedModules.length} / {generatedCourse.length}
                      </span>
                    </div>
                  </div>

                  {/* Modules Iterations */}
                  {generatedCourse.map((mod, index) => {
                    const matchedClip = clips.find(c => c.id === mod.suggested_clip_id);
                    const selectedAns = selectedAnswers[mod.id];
                    const showExp = showExplanation[mod.id];
                    const isCompleted = completedModules.includes(mod.id);

                    return (
                      <div
                        key={mod.id}
                        className={`bg-slate-900 border rounded-2xl p-5 space-y-4 transition-all ${
                          isCompleted ? "border-emerald-500/30 shadow-[0_4px_12px_rgba(16,185,129,0.03)]" : "border-slate-800"
                        }`}
                        id={`module-block-${mod.id}`}
                      >
                        {/* Title and Badge status bar */}
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <span className="text-[9px] bg-slate-950 text-slate-400 border border-slate-850 font-mono px-2 py-0.5 rounded uppercase">
                              Module {index + 1} • {mod.duration}
                            </span>
                            <h3 className="font-bold text-sm text-slate-100 mt-1">{mod.title}</h3>
                          </div>

                          {isCompleted && (
                            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-emerald-500/15 flex items-center gap-1">
                              <CheckCircle size={10} />
                              Lesson Passed
                            </span>
                          )}
                        </div>

                        {/* Principles Summary Block */}
                        <p className="text-xs text-slate-400 leading-relaxed font-sans">{mod.lesson_text}</p>

                        {/* Injected Interactive Quote */}
                        <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl italic text-[11px] text-slate-350 flex gap-2">
                          <span className="text-lg text-yellow-400 leading-none">“</span>
                          <p className="flex-1">{mod.inspiration_quote}</p>
                        </div>

                        {/* Interactive Lecture Short Trigger link */}
                        {matchedClip && (
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="h-7 w-7 rounded bg-yellow-400/10 text-yellow-400 flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold">
                                🎬
                              </div>
                              <div className="min-w-0">
                                <span className="block text-[9px] text-slate-500 font-mono">Curated Interactive Speech Highlight:</span>
                                <h4 className="font-semibold text-xs text-slate-300 truncate">{matchedClip.title}</h4>
                              </div>
                            </div>

                            <button
                              onClick={() => onOpenEditModal(matchedClip)}
                              className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 px-3 py-1.5 rounded-lg text-[10.5px] font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer"
                              type="button"
                            >
                              <Play size={10} fill="currentColor" />
                              View Lecture Short
                            </button>
                          </div>
                        )}

                        {/* Interactive Multiple Choice Knowledge Check Quiz */}
                        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-3">
                          <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
                            <BrainCircuit size={12} className="text-yellow-400" />
                            <span>Lesson Quiz / Knowledge Check:</span>
                          </div>

                          <p className="text-[11.5px] text-slate-300 font-medium leading-normal">{mod.quiz.question}</p>

                          {/* Options stack */}
                          <div className="space-y-1.5">
                            {mod.quiz.options.map((opt, oIdx) => {
                              const isSelected = selectedAns === oIdx;
                              const isCorrect = mod.quiz.answerIndex === oIdx;
                              
                              let btnStyle = "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white";
                              if (showExp && isSelected) {
                                btnStyle = isCorrect
                                  ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300 font-medium"
                                  : "bg-red-950/40 border-red-500/50 text-red-300 font-medium";
                              } else if (showExp && isCorrect) {
                                btnStyle = "bg-emerald-955 border-emerald-800/60 text-emerald-400";
                              }

                              return (
                                <button
                                  key={oIdx}
                                  onClick={() => answerQuiz(mod.id, oIdx, mod.quiz.answerIndex)}
                                  disabled={showExp}
                                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-all flex items-center gap-2.5 ${btnStyle}`}
                                  type="button"
                                >
                                  <span className="h-4 w-4 rounded-full bg-slate-950 border border-slate-800 text-[9px] font-mono font-bold flex items-center justify-center text-slate-500 shrink-0 select-none">
                                    {String.fromCharCode(65 + oIdx)}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Quiz answer explanation feedback details */}
                          {showExp && (
                            <div className={`p-3 rounded-lg border text-[10.5px] leading-relaxed flex gap-2 ${
                              selectedAns === mod.quiz.answerIndex
                                ? "bg-emerald-950/10 border-emerald-900/40 text-emerald-400/90"
                                : "bg-red-950/10 border-red-900/40 text-red-400/90"
                            }`}>
                              {selectedAns === mod.quiz.answerIndex ? (
                                <CheckCircle size={14} className="shrink-0 text-emerald-400 mt-0.5" />
                              ) : (
                                <ShieldAlert size={14} className="shrink-0 text-red-400 mt-0.5" />
                              )}
                              <div>
                                <strong className="font-semibold block mb-0.5">
                                  {selectedAns === mod.quiz.answerIndex ? "That's Correct!" : "Review Required"}
                                </strong>
                                <p>{mod.quiz.explanation}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
