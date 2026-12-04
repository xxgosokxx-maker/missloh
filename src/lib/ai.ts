import { z } from "zod";
import { uploadBlob } from "@/lib/blob";
import { fetchWithRetry } from "@/lib/fetchRetry";
import {
  buildCurriculumPrompt,
  getFrenchImmersionBrief,
  type CurriculumBrief,
} from "@/lib/curriculum/frenchImmersion";
import { isFrenchLanguage } from "@/lib/curriculum/levels";
import {
  pageTargetForGrade,
  pageTargetForLevel,
} from "@/lib/curriculum/pageTargets";

const SceneSchema = z.object({
  subtitle: z
    .string()
    .describe(
      "The text the student reads aloud for this scene, written in the target language"
    ),
  imagePrompt: z
    .string()
    .describe("A short, vivid visual prompt describing this scene"),
});

const StorySchema = z.object({
  characters: z
    .string()
    .describe(
      "Character bible: 1-3 sentences in English describing the recurring characters' species, body shape, colors, hair, clothing, and distinctive features. Every scene's illustration will reference this to keep characters consistent."
    ),
  scenes: z.array(SceneSchema).min(5).max(15),
});

const SubtitleListSchema = z.object({
  subtitles: z.array(z.string()),
});

const SCENE_JSON_SCHEMA = {
  type: "object",
  properties: {
    subtitle: { type: "string" },
    imagePrompt: { type: "string" },
  },
  required: ["subtitle", "imagePrompt"],
  additionalProperties: false,
};

const STORY_JSON_SCHEMA = {
  type: "object",
  properties: {
    characters: { type: "string" },
    scenes: {
      type: "array",
      items: SCENE_JSON_SCHEMA,
      minItems: 5,
      maxItems: 15,
    },
  },
  required: ["characters", "scenes"],
  additionalProperties: false,
};

const SUBTITLE_LIST_JSON_SCHEMA = {
  type: "object",
  properties: {
    subtitles: { type: "array", items: { type: "string" } },
  },
  required: ["subtitles"],
  additionalProperties: false,
};

export type StoryLevel = 1 | 2 | 3;

export function clampLevel(value: unknown): StoryLevel {
  const n = Math.round(Number(value));
  if (n <= 1) return 1;
  if (n >= 3) return 3;
  return 2;
}

export type GenerateStoryInput = {
  title: string;
  description: string;
  difficulty: number;
  language: string;
  imageStyle: string;
  grade?: number | null;
};

function languageLabel(language: string): string {
  if (/mandarin|chinese|中文/i.test(language)) {
    return "Traditional Chinese (繁體中文, as used in Taiwan / Hong Kong — NOT Simplified Chinese)";
  }
  return language;
}

const OPENROUTER_TEXT_MODEL = "google/gemini-3.1-flash-lite";

type JsonSchema = Record<string, unknown>;

async function generateOpenRouterJson<T>(opts: {
  name: string;
  prompt: string;
  schema: JsonSchema;
  validate: (value: unknown) => T;
}): Promise<T> {
  const res = await fetchWithRetry(`${OPENROUTER_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_KEY()}`,
      "Content-Type": "application/json",
      "X-Title": "Miss Loh's Language Master",
    },
    body: JSON.stringify({
      model: OPENROUTER_TEXT_MODEL,
      messages: [{ role: "user", content: opts.prompt }],
      provider: { require_parameters: true },
      response_format: {
        type: "json_schema",
        json_schema: { name: opts.name, strict: true, schema: opts.schema },
      },
    }),
  }, 3, 90_000);
  if (!res.ok) {
    throw new Error(
      `OpenRouter ${opts.name} failed: ${res.status} ${await res.text()}`
    );
  }
  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  };
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    const detail = json.error?.message ? ` (${json.error.message})` : "";
    throw new Error(`OpenRouter ${opts.name} returned no content${detail}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      `OpenRouter ${opts.name} returned non-JSON: ${text.slice(0, 200)}`
    );
  }
  return opts.validate(parsed);
}

function pageTarget(
  level: StoryLevel,
  brief: CurriculumBrief | null
): { min: number; max: number } {
  return brief ? pageTargetForGrade(brief.grade) : pageTargetForLevel(level);
}

export async function generateStoryScenes(input: GenerateStoryInput) {
  const lang = languageLabel(input.language);
  const level = clampLevel(input.difficulty);
  const brief = isFrenchLanguage(input.language)
    ? getFrenchImmersionBrief(input.grade, level)
    : null;
  const pages = pageTarget(level, brief);
  const subtitleLength = brief
    ? ` Keep each subtitle to ${brief.captionTarget.min}–${brief.captionTarget.max} words.`
    : "";
  return generateOpenRouterJson({
    name: "story",
    schema: STORY_JSON_SCHEMA,
    validate: (value) => StorySchema.parse(value),
    prompt: `You are a language-learning picture book author.
Write a short picture book for a student learning ${lang}.

Title: ${input.title}
Description: ${input.description}
Difficulty (1 = beginner, 3 = advanced near-native): ${level}
- Level 1: very short sentences, present tense, high-frequency vocabulary only
- Level 2: compound sentences, common past/future tenses, everyday vocabulary
- Level 3: longer sentences, varied tenses and connectors, richer vocabulary and idiom
${brief ? `\n${buildCurriculumPrompt(brief)}\n` : ""}
Return a character bible AND ${pages.min}-${pages.max} scenes (one scene per page). The book should be ${pages.min}-${pages.max} pages long.

- characters: 1-3 sentences describing the recurring characters' species, colors, clothing, hair, and distinctive features. These will be illustrated consistently across every scene.
- scenes[].subtitle: one sentence the student will read aloud, IN ${lang}, matched to difficulty level.${subtitleLength} For Chinese: use ONLY Traditional characters (e.g. 學, 愛, 們, 說, 買) — never Simplified (e.g. 学, 爱, 们, 说, 买).
- scenes[].imagePrompt: a vivid visual scene description in English. Describe WHAT the characters are doing and WHERE — do NOT re-describe the characters themselves (the bible handles that). Mention art style "${input.imageStyle}".`,
  });
}

export async function regenerateSubtitles(opts: {
  title: string;
  description: string;
  language: string;
  difficulty: number;
  imagePrompts: string[];
  grade?: number | null;
}): Promise<string[]> {
  const lang = languageLabel(opts.language);
  const level = clampLevel(opts.difficulty);
  const brief = isFrenchLanguage(opts.language)
    ? getFrenchImmersionBrief(opts.grade, level)
    : null;
  const subtitleLength = brief
    ? ` Keep each subtitle to ${brief.captionTarget.min}–${brief.captionTarget.max} words.`
    : "";
  const object = await generateOpenRouterJson({
    name: "subtitles",
    schema: SUBTITLE_LIST_JSON_SCHEMA,
    validate: (value) => SubtitleListSchema.parse(value),
    prompt: `You are remixing an existing picture book into ${lang} for a student at difficulty ${level} (1 = beginner, 3 = advanced near-native).
- Level 1: very short sentences, present tense, high-frequency vocabulary only
- Level 2: compound sentences, common past/future tenses, everyday vocabulary
- Level 3: longer sentences, varied tenses and connectors, richer vocabulary and idiom
${brief ? `\n${buildCurriculumPrompt(brief)}\n` : ""}
The original story stays the same visually. You MUST return exactly ${opts.imagePrompts.length} subtitles, one per scene, in order, each written IN ${lang}.${subtitleLength} For Chinese: use ONLY Traditional characters (e.g. 學, 愛, 們, 說, 買) — never Simplified (e.g. 学, 爱, 们, 说, 买).

Title: ${opts.title}
Description: ${opts.description}

Scenes (each will keep its existing illustration):
${opts.imagePrompts.map((p, i) => `${i + 1}. ${p}`).join("\n")}`,
  });
  if (object.subtitles.length !== opts.imagePrompts.length) {
    throw new Error(
      `Expected ${opts.imagePrompts.length} subtitles, got ${object.subtitles.length}`
    );
  }
  return object.subtitles;
}

export type RenderedImage = { data: string; mime: string };

const IMAGE_MAX_DIMENSION = 1024;
const WEBP_QUALITY = 80;
const RENDERED_IMAGE_MIME = "image/webp";
const SCENE_IMAGE_ASPECT_RATIO = "4:3";
const SCENE_IMAGE_RATIO = 4 / 3;
const AVATAR_IMAGE_ASPECT_RATIO = "1:1";

const OPENROUTER_BASE = "https://openrouter.ai/api/v1";
const OPENROUTER_IMAGE_MODEL = "google/gemini-3.1-flash-lite-image";
const OPENROUTER_TTS_MODEL = "google/gemini-3.8-flash-lite-tts";

const OPENROUTER_KEY = () => {
  const k = process.env.OPENROUTER_API_KEY;
  if (!k) throw new Error("OPENROUTER_API_KEY is not set");
  return k;
};

async function renderWithOpenRouter(opts: {
  prompt: string;
  aspectRatio: string;
  referenceImage?: RenderedImage;
}): Promise<RenderedImage> {
  const body: {
    model: string;
    prompt: string;
    aspect_ratio: string;
    n: number;
    response_format: string;
    input_references?: {
      type: "image_url";
      image_url: { url: string };
    }[];
  } = {
    model: OPENROUTER_IMAGE_MODEL,
    prompt: opts.prompt,
    aspect_ratio: opts.aspectRatio,
    n: 1,
    response_format: "b64_json",
  };
  if (opts.referenceImage) {
    body.input_references = [
      {
        type: "image_url",
        image_url: {
          url: `data:${opts.referenceImage.mime};base64,${opts.referenceImage.data}`,
        },
      },
    ];
  }

  const res = await fetchWithRetry(`${OPENROUTER_BASE}/images`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_KEY()}`,
      "Content-Type": "application/json",
      "X-Title": "Miss Loh's Language Master",
    },
    body: JSON.stringify(body),
  }, 3, 90_000);
  if (!res.ok) {
    throw new Error(
      `OpenRouter image failed: ${res.status} ${await res.text()}`
    );
  }
  const json = (await res.json()) as {
    data?: { b64_json?: string; media_type?: string }[];
    error?: { message?: string };
  };
  const img = json.data?.[0];
  if (!img?.b64_json) {
    const detail = json.error?.message ? ` (${json.error.message})` : "";
    throw new Error(`OpenRouter image returned no image data${detail}`);
  }
  return { data: img.b64_json, mime: img.media_type ?? "image/png" };
}

export async function renderSceneImage(opts: {
  imagePrompt: string;
  imageStyle: string;
  characters: string;
  referenceImage?: RenderedImage;
}): Promise<RenderedImage> {
  const NO_TEXT_RULE =
    "STRICT RULE: the image must contain ZERO written text of any kind. No letters, words, numbers, captions, titles, speech bubbles, thought bubbles, signs, shop names, book covers, street signs, labels, logos, watermarks, or signatures. If a sign or book naturally appears in the scene, render it blank or with abstract patterns — never with readable characters.";

  const textPart = opts.referenceImage
    ? `Generate a NEW illustration for the next page of a children's picture book. This is a DIFFERENT scene from the reference image — do NOT copy or return the reference image. Use the reference ONLY as a style guide for character designs, faces, body proportions, clothing colors, line work, and art style.
Art style: ${opts.imageStyle}.
Characters (keep them visually consistent with the reference): ${opts.characters}
New scene to illustrate (this is what must be drawn, it is different from the reference): ${opts.imagePrompt}
Produce a single new illustration in LANDSCAPE orientation (wider than tall, 4:3 aspect ratio) showing the new scene above, no panels, no borders.
${NO_TEXT_RULE}`
    : `Generate the opening page of a children's picture book as a single illustration in LANDSCAPE orientation (wider than tall, 4:3 aspect ratio).
Art style: ${opts.imageStyle}.
Characters (draw them consistently so later pages can reference this image): ${opts.characters}
Scene: ${opts.imagePrompt}
Produce a single illustration in LANDSCAPE orientation (wider than tall, 4:3 aspect ratio), no panels, no borders.
${NO_TEXT_RULE}`;

  return renderWithOpenRouter({
    prompt: textPart,
    aspectRatio: SCENE_IMAGE_ASPECT_RATIO,
    referenceImage: opts.referenceImage,
  });
}

export async function renderAvatarImage(opts: {
  style: string;
  gender: "male" | "female";
  index: number;
}): Promise<RenderedImage> {
  const NO_TEXT_RULE =
    "STRICT RULE: the image must contain ZERO written text of any kind. No letters, words, numbers, captions, signs, labels, logos, watermarks, or signatures.";

  const childWord = opts.gender === "male" ? "boy" : "girl";
  const textPart = `Generate a single character portrait avatar for a children's language-learning app.
Art style: ${opts.style}.
Subject: a friendly, kind-looking ${childWord} aged about 8, head-and-shoulders portrait, looking towards the camera with a warm smile.
Composition: square framing, the character centered and clearly visible, simple soft pastel background (no scenery, no props, no other characters).
Variation seed ${opts.index}: make this distinct from other variants — different hair colour/style, skin tone, and outfit colour.
Vibrant but soft colours suitable for kids. No panels, no borders, no frames.
${NO_TEXT_RULE}`;

  return renderWithOpenRouter({
    prompt: textPart,
    aspectRatio: AVATAR_IMAGE_ASPECT_RATIO,
  });
}

export async function uploadRenderedImage(
  img: RenderedImage,
  pathname: string,
  opts: { forceLandscape?: boolean } = {}
): Promise<string> {
  const { default: sharp } = await import("sharp");
  const raw = Buffer.from(img.data, "base64");
  let pipeline = sharp(raw);
  if (opts.forceLandscape) {
    const meta = await pipeline.metadata();
    const w = meta.width ?? 0;
    const h = meta.height ?? 0;
    if (w > 0 && h > 0 && w <= h) {
      const targetW = Math.min(w, IMAGE_MAX_DIMENSION);
      const targetH = Math.round(targetW / SCENE_IMAGE_RATIO);
      pipeline = pipeline.resize(targetW, targetH, {
        fit: "cover",
        position: "centre",
      });
    }
  }
  const webp = await pipeline
    .resize(IMAGE_MAX_DIMENSION, IMAGE_MAX_DIMENSION, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  return uploadBlob(pathname, webp, RENDERED_IMAGE_MIME);
}

export type VoiceGender = "male" | "female";

function voiceName(gender: VoiceGender): string {
  // Gemini prebuilt voices, picked for warm storytelling cadence:
  //   Aoede (female, breezy/warm), Charon (male, clear narrator).
  return gender === "male" ? "Charon" : "Aoede";
}

function ttsStyleInstruction(language: string, level: StoryLevel): string {
  if (/mandarin|chinese|中文/i.test(language)) {
    if (level === 1) {
      return "請以溫暖、緩慢、清晰的兒童故事書朗讀語氣朗讀下面這句話，語速明顯放慢，每個字都咬字清楚，並在標點符號處明顯停頓，方便初學者跟讀。";
    }
    if (level === 3) {
      return "請以溫暖、輕快活潑的兒童故事書朗讀語氣朗讀下面這句話，語速比平常稍快但仍然清楚自然，在標點符號處自然停頓。";
    }
    return "請以溫暖、自然的兒童故事書朗讀語氣朗讀下面這句話，語速自然平穩，咬字清晰，並在標點符號處自然停頓。";
  }
  if (/french|français|francais/i.test(language)) {
    if (level === 1) {
      return "Lis chaleureusement et lentement, comme un instituteur qui raconte un livre d'images à un enfant tout débutant. Articule très clairement chaque syllabe et marque des pauses nettes aux virgules et aux points.";
    }
    if (level === 3) {
      return "Lis chaleureusement et avec entrain, comme un instituteur qui raconte un livre d'images à un enfant déjà à l'aise. Garde un rythme léger et un peu plus vif que la normale tout en restant clair, en marquant des pauses naturelles aux virgules et aux points.";
    }
    return "Lis chaleureusement, comme un instituteur qui raconte un livre d'images à un enfant débutant, à un rythme naturel et régulier, en articulant clairement et en marquant des pauses naturelles aux virgules et aux points.";
  }
  if (level === 1) {
    return "Read aloud slowly and warmly, like a teacher narrating a children's picture book to a brand-new beginner. Articulate every syllable clearly and pause distinctly at commas and periods so the child can follow along.";
  }
  if (level === 3) {
    return "Read aloud warmly and with a light, upbeat pace, like a teacher narrating a children's picture book to a confident young reader. Keep it crisp and a touch quicker than normal, still clear, and pause naturally at commas and periods.";
  }
  return "Read aloud warmly and at a natural, steady pace, like a teacher narrating a children's picture book. Articulate clearly and pause naturally at commas and periods.";
}

export async function generateSceneAudio(
  subtitle: string,
  pathname: string,
  language: string,
  level: StoryLevel,
  gender: VoiceGender = "female"
): Promise<string> {
  const res = await fetchWithRetry(`${OPENROUTER_BASE}/audio/speech`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_KEY()}`,
      "Content-Type": "application/json",
      "X-Title": "Miss Loh's Language Master",
    },
    body: JSON.stringify({
      model: OPENROUTER_TTS_MODEL,
      input: subtitle,
      voice: voiceName(gender),
      instructions: ttsStyleInstruction(language, level),
      response_format: "wav",
    }),
  }, 4, 45_000);
  if (!res.ok) {
    throw new Error(`OpenRouter TTS failed: ${res.status} ${await res.text()}`);
  }
  const wav = Buffer.from(await res.arrayBuffer());
  if (wav.length === 0) throw new Error("OpenRouter TTS returned no audio");
  return uploadBlob(pathname, wav, "audio/wav");
}
