import { NextResponse } from "next/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { scenes, stories } from "@/lib/db/schema";
import { clampLevel, type VoiceGender } from "@/lib/ai";
import { generateSceneAudioBatch } from "@/lib/audioBatch";
import { mapLimit } from "@/lib/concurrency";

export const maxDuration = 300;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const { id } = await params;
  const [story] = await db
    .select()
    .from(stories)
    .where(
      and(eq(stories.id, id), eq(stories.creatorId, session.user.id))
    );
  if (!story) return new NextResponse("Not found", { status: 404 });

  const missingOnly = new URL(req.url).searchParams.get("missing") === "1";
  const sceneRows = await db
    .select()
    .from(scenes)
    .where(
      missingOnly
        ? and(eq(scenes.storyId, story.id), isNull(scenes.audioUrl))
        : eq(scenes.storyId, story.id)
    )
    .orderBy(asc(scenes.order));

  const level = clampLevel(story.difficulty);
  const audioUrls = await generateSceneAudioBatch(
    sceneRows.map((s) => ({
      subtitle: s.subtitle,
      pathname: `stories/${story.id}/${s.id}-${Date.now()}.wav`,
      language: story.language,
      level,
      gender: story.voice as VoiceGender,
    }))
  );

  const updated: { id: string; audioUrl: string }[] = [];
  let failed = 0;
  await mapLimit(sceneRows, 4, async (scene, index) => {
    const audioUrl = audioUrls[index];
    if (!audioUrl) {
      failed++;
      return;
    }
    await db.update(scenes).set({ audioUrl }).where(eq(scenes.id, scene.id));
    updated.push({ id: scene.id, audioUrl });
  });

  return NextResponse.json({
    regenerated: updated.length,
    failed,
    scenes: updated,
  });
}
