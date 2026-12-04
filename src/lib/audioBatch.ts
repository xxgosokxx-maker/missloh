import {
  generateSceneAudio,
  type StoryLevel,
  type VoiceGender,
} from "@/lib/ai";
import { mapLimit } from "@/lib/concurrency";

// TTS is the flakiest OpenRouter call, so keep first-pass concurrency low and
// retry only the failures with generous spacing.
const FIRST_PASS_CONCURRENCY = 3;
const RETRY_CONCURRENCY = 2;
const RETRY_ROUNDS = 2;

export type SceneAudioJob = {
  subtitle: string;
  pathname: string;
  language: string;
  level: StoryLevel;
  gender: VoiceGender;
};

export async function generateSceneAudioBatch(
  jobs: readonly SceneAudioJob[]
): Promise<(string | null)[]> {
  async function run(job: SceneAudioJob): Promise<string | null> {
    try {
      return await generateSceneAudio(
        job.subtitle,
        job.pathname,
        job.language,
        job.level,
        job.gender
      );
    } catch (err) {
      console.error(`[audio] ${job.pathname} failed:`, err);
      return null;
    }
  }

  const urls = await mapLimit(jobs, FIRST_PASS_CONCURRENCY, run);

  for (let round = 0; round < RETRY_ROUNDS; round++) {
    const missing = urls
      .map((url, index) => (url ? -1 : index))
      .filter((index) => index >= 0);
    if (missing.length === 0) break;
    await new Promise((resolve) => setTimeout(resolve, 2000 * (round + 1)));
    const retried = await mapLimit(missing, RETRY_CONCURRENCY, (index) =>
      run(jobs[index])
    );
    missing.forEach((index, i) => {
      urls[index] = retried[i];
    });
  }

  return urls;
}
