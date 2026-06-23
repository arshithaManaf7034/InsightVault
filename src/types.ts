export enum Category {
  MOTIVATION = "MOTIVATION",
  SUCCESS = "SUCCESS",
  DISCIPLINE = "DISCIPLINE",
  LEADERSHIP = "LEADERSHIP",
  PRODUCTIVITY = "PRODUCTIVITY",
  ENTREPRENEURSHIP = "ENTREPRENEURSHIP",
  SPIRITUALITY = "SPIRITUALITY",
  BUSINESS = "BUSINESS",
  FAITH = "FAITH"
}

export enum CaptionStyle {
  STYLE_A = "LARGE_YELLOW_TEXT", // Style A: Large Yellow text
  STYLE_B = "TIKTOK_CAPTIONS",   // Style B: TikTok captions (green/red active, bold)
  STYLE_C = "MINIMAL_WHITE"      // Style C: Minimal white text
}

export interface Channel {
  id: string;
  name: string;
  youtube_url: string;
  active: boolean;
  category: Category;
  created_at: string;
  processedCount: number;
}

export interface Settings {
  shorts_per_day: number;
  clip_duration: number; // 30, 45, 60
  caption_style: CaptionStyle;
}

export interface WordTimestamp {
  word: string;
  start: number; // in seconds
  end: number;   // in seconds
}

export interface Highlight {
  id: string;
  title: string;
  description: string;
  hashtags: string[];
  start_time: number; // in seconds
  end_time: number;   // in seconds
  viral_score: number; // 0-100
  category: Category;
  hook_rating: number; // 0-100
  delivery_rating: number; // 0-100
  retention_rating: number; // 0-100
  justification: string;
}

export interface Clip {
  id: string;
  highlight_id: string;
  channel_id: string;
  channel_name: string;
  source_video_title: string;
  source_video_url: string;
  title: string;
  description: string;
  hashtags: string[];
  category: Category;
  viral_score: number;
  start_time: number;
  end_time: number;
  words: WordTimestamp[];
  caption_style: CaptionStyle;
  broll_enabled: boolean;
  bg_music_theme: string;
  created_at: string;
  video_url: string; // fallback synthetic visual simulation source
}

export interface PipelineLogs {
  timestamp: string;
  level: "info" | "success" | "warning" | "error";
  message: string;
}

export interface PipelineState {
  status: "idle" | "fetching" | "transcribing" | "analyzing" | "rendering" | "completed" | "failed";
  progress: number;
  currentVideoTitle: string;
  logs: PipelineLogs[];
}
