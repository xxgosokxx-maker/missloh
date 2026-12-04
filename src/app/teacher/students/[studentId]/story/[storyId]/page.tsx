import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  stories,
  scenes,
  recordings,
  assignments,
  users,
} from "@/lib/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { StoryPlayer } from "@/components/StoryPlayer";
import { EvaluateStoryButton } from "@/components/EvaluateStoryButton";
import { displayName } from "@/lib/names";
import { Avatar } from "@/components/Avatar";

export default async function TeacherReviewPage({
  params,
}: {
  params: Promise<{ studentId: string; storyId: string }>;
}) {
  const { studentId, storyId } = await params;
  const session = await auth();

  const [[story], [student], [assignment]] = await Promise.all([
    db
      .select({ id: stories.id, title: stories.title })
      .from(stories)
      .where(and(eq(stories.id, storyId), eq(stories.creatorId, session!.user.id))),
    db
      .select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, studentId)),
    db
      .select({ id: assignments.id })
      .from(assignments)
      .where(
        and(
          eq(assignments.studentId, studentId),
          eq(assignments.storyId, storyId)
        )
      ),
  ]);
  if (!story) notFound();
  if (!student) notFound();

  const [sceneRows, recs] = await Promise.all([
    db
      .select({
        id: scenes.id,
        subtitle: scenes.subtitle,
        imageUrl: scenes.imageUrl,
        audioUrl: scenes.audioUrl,
      })
      .from(scenes)
      .where(eq(scenes.storyId, storyId))
      .orderBy(asc(scenes.order)),
    assignment
      ? db
          .select({
            sceneId: recordings.sceneId,
            audioUrl: recordings.audioUrl,
            aiScore: recordings.aiScore,
            aiAccuracy: recordings.aiAccuracy,
            aiClarity: recordings.aiClarity,
            aiFeedback: recordings.aiFeedback,
            aiTranscript: recordings.aiTranscript,
          })
          .from(recordings)
          .where(eq(recordings.assignmentId, assignment.id))
      : Promise.resolve([]),
  ]);
  const recBySceneId = new Map(recs.map((r) => [r.sceneId, r]));

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/teacher/students"
          className="text-xs font-medium text-ink-500 transition hover:text-ink-900"
        >
          ← Back to students
        </Link>
        <div className="mt-2 text-xs uppercase tracking-wide text-ink-500">
          Reviewing
        </div>
        <div className="mt-1 flex items-center gap-3">
          <Avatar
            url={student.avatarUrl}
            name={student.name}
            size="lg"
          />
          <div className="min-w-0">
            <h1 className="font-display text-3xl tracking-tight text-ink-900 sm:text-4xl">
              {displayName(student.name)}
            </h1>
            <div className="mt-1 text-sm text-ink-600">
              on <span className="font-medium text-ink-800">{story.title}</span>
            </div>
          </div>
        </div>
        {assignment && (
          <div className="mt-4">
            <EvaluateStoryButton assignmentId={assignment.id} />
          </div>
        )}
      </div>
      <StoryPlayer
        scenes={sceneRows.map((s) => {
          const rec = recBySceneId.get(s.id);
          return {
            id: s.id,
            subtitle: s.subtitle,
            imageUrl: s.imageUrl,
            audioUrl: s.audioUrl,
            studentAudioUrl: rec?.audioUrl ?? null,
            aiScore: rec?.aiScore ?? null,
            aiAccuracy: rec?.aiAccuracy ?? null,
            aiClarity: rec?.aiClarity ?? null,
            aiFeedback: rec?.aiFeedback ?? null,
            aiTranscript: rec?.aiTranscript ?? null,
          };
        })}
        mode="review"
      />
    </div>
  );
}
