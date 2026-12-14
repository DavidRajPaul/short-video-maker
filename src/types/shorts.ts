import z from "zod";

export enum MusicMoodEnum {
  sad = "sad",
  melancholic = "melancholic",
  happy = "happy",
  euphoric = "euphoric/high",
  excited = "excited",
  chill = "chill",
  uneasy = "uneasy",
  angry = "angry",
  dark = "dark",
  hopeful = "hopeful",
  contemplative = "contemplative",
  funny = "funny/quirky",
}

export enum CaptionPositionEnum {
  top = "top",
  center = "center",
  bottom = "bottom",
}

export type Scene = {
  captions: Caption[];
  video: string;
  audio: {
    url: string;
    duration: number;
  };
};

export const narrationDelivery = z.enum(["uplifting", "warm", "reverent", "reflective", "powerful", "gentle"]);
export const narrationProfile = z.object({
  mood: narrationDelivery.default("uplifting"),
  intensity: z.number().int().min(0).max(100).default(75),
});
export type NarrationProfile = z.infer<typeof narrationProfile>;

export const narrationSegment = z.object({
  text: z.string().trim().min(1),
  delivery: narrationDelivery.optional(),
  pauseAfterMs: z.number().int().min(0).max(2000).optional(),
});
export type NarrationSegment = z.infer<typeof narrationSegment>;

export const sceneInput = z.object({
  text: z.string().describe("Text to be spoken in the video"),
  narration: z.object({ segments: z.array(narrationSegment).min(1).max(50) }).optional()
    .describe("Optional structured delivery. Segment speech must match scene.text."),
  searchTerms: z
    .array(z.string())
    .describe(
      "Search term for video, 1 word, and at least 2-3 search terms should be provided for each scene. Make sure to match the overall context with the word - regardless what the video search result would be.",
    ),
});
export type SceneInput = z.infer<typeof sceneInput>;

export enum VoiceEnum {
  af_heart = "af_heart",
  af_alloy = "af_alloy",
  af_aoede = "af_aoede",
  af_bella = "af_bella",
  af_jessica = "af_jessica",
  af_kore = "af_kore",
  af_nicole = "af_nicole",
  af_nova = "af_nova",
  af_river = "af_river",
  af_sarah = "af_sarah",
  af_sky = "af_sky",
  am_adam = "am_adam",
  am_echo = "am_echo",
  am_eric = "am_eric",
  am_fenrir = "am_fenrir",
  am_liam = "am_liam",
  am_michael = "am_michael",
  am_onyx = "am_onyx",
  am_puck = "am_puck",
  am_santa = "am_santa",
  bf_emma = "bf_emma",
  bf_isabella = "bf_isabella",
  bm_george = "bm_george",
  bm_lewis = "bm_lewis",
  bf_alice = "bf_alice",
  bf_lily = "bf_lily",
  bm_daniel = "bm_daniel",
  bm_fable = "bm_fable",
  // 60% am_onyx + 40% am_michael style blend (deep, natural); used by On This Day.
  am_deep = "am_deep",
}

export enum OrientationEnum {
  landscape = "landscape",
  portrait = "portrait",
}

export enum MusicVolumeEnum {
  muted = "muted",
  low = "low",
  medium = "medium",
  high = "high",
}

export const bibleQuizCard = z.object({
  question: z.string().trim().min(5).max(180),
  choices: z.tuple([z.string().trim().min(1).max(48), z.string().trim().min(1).max(48), z.string().trim().min(1).max(48)]),
  hook: z.string().trim().max(100).optional(),
  cta: z.string().trim().max(100).optional(),
  // On This Day history quiz: separate layout; Grace requests omit both fields.
  theme: z.enum(["bible", "history"]).optional(),
  date: z.object({
    month: z.string().trim().min(3).max(12),
    day: z.number().int().min(1).max(31),
    year: z.string().trim().min(1).max(12),
  }).optional(),
});
export type BibleQuizCard = z.infer<typeof bibleQuizCard>;

export const renderConfig = z.object({
  quizCard: bibleQuizCard.optional()
    .describe("Quiz-specific persistent question/options panel with animated funny background; skips per-word captions."),
  narrationProfile: narrationProfile.optional()
    .describe("Opt into Kokoro-safe segmented narration; defaults uplifting, 75%, 0.9x speed."),
  speechSpeed: z.number().min(0.75).max(1.2).optional()
    .describe("Narration rate. Use 0.9 for steady devotional speech."),
  coverTitle: z.string().trim().min(1).max(60).optional()
    .describe("Accurate cover headline, ideally 3 to 6 words."),
  coverSubtitle: z.string().trim().max(80).optional()
    .describe("Morning Prayer or the verified Bible reference."),
  clipHistorySize: z.number().int().min(30).max(365).optional()
    .describe("Completed videos to exclude when selecting footage. Default 60."),
  strictChristianVisuals: z.boolean().optional()
    .describe("Require Bible, Christian prayer, or church imagery in every stock scene."),

  paddingBack: z
    .number()
    .optional()
    .describe(
      "For how long the video should be playing after the speech is done, in milliseconds. 1500 is a good value.",
    ),
  music: z
    .nativeEnum(MusicMoodEnum)
    .optional()
    .describe("Music tag to be used to find the right music for the video"),
  captionPosition: z
    .nativeEnum(CaptionPositionEnum)
    .optional()
    .describe("Position of the caption in the video"),
  captionBackgroundColor: z
    .string()
    .optional()
    .describe(
      "Background color of the caption, a valid css color, default is blue",
    ),
  voice: z
    .nativeEnum(VoiceEnum)
    .optional()
    .describe("Voice to be used for the speech, default is af_heart"),
  orientation: z
    .nativeEnum(OrientationEnum)
    .optional()
    .describe("Orientation of the video, default is portrait"),
  musicVolume: z
    .nativeEnum(MusicVolumeEnum)
    .optional()
    .describe("Volume of the music, default is high"),
});
export type RenderConfig = z.infer<typeof renderConfig>;

export type Voices = `${VoiceEnum}`;

export type Video = {
  id: string;
  url: string;
  width: number;
  height: number;
};
export type Caption = {
  text: string;
  startMs: number;
  endMs: number;
};

export type CaptionLine = {
  texts: Caption[];
};
export type CaptionPage = {
  startMs: number;
  endMs: number;
  lines: CaptionLine[];
};

export const createShortInput = z.object({
  scenes: z.array(sceneInput).describe("Each scene to be created"),
  config: renderConfig.describe("Configuration for rendering the video"),
});
export type CreateShortInput = z.infer<typeof createShortInput>;

export type VideoStatus = "processing" | "ready" | "failed";

export type Music = {
  file: string;
  start: number;
  end: number;
  mood: string;
};
export type MusicForVideo = Music & {
  url: string;
};

export type MusicTag = `${MusicMoodEnum}`;

export type kokoroModelPrecision = "fp32" | "fp16" | "q8" | "q4" | "q4f16";

export type whisperModels =
  | "tiny"
  | "tiny.en"
  | "base"
  | "base.en"
  | "small"
  | "small.en"
  | "medium"
  | "medium.en"
  | "large-v1"
  | "large-v2"
  | "large-v3"
  | "large-v3-turbo";
