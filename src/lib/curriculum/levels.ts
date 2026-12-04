export type AppLevel = 1 | 2 | 3;
export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const CURRICULUM_PROGRAM = "ontario-french-immersion" as const;
export const CURRICULUM_GRADES: readonly Grade[] = [1, 2, 3, 4, 5, 6, 7, 8];

export function isGrade(value: unknown): value is Grade {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 8
  );
}

export function asGrade(value: unknown): Grade | null {
  const n = typeof value === "string" ? Number(value) : value;
  return isGrade(n) ? n : null;
}

export function levelForGrade(grade: Grade): AppLevel {
  if (grade <= 3) return 1;
  if (grade <= 6) return 2;
  return 3;
}

export function defaultGradeForLevel(level: number): Grade {
  const clamped = Math.max(1, Math.min(3, Math.round(level)));
  if (clamped === 1) return 2;
  if (clamped === 2) return 5;
  return 8;
}

export function isFrenchLanguage(language: string): boolean {
  return /french|fran[çc]ais/i.test(language);
}

// Resolve the Ontario grade to align to. French always gets a grade (explicit
// if provided, otherwise derived from the app level); other languages get none.
export function resolveGrade(input: {
  grade?: unknown;
  difficulty?: unknown;
  language: string;
}): Grade | null {
  if (!isFrenchLanguage(input.language)) return null;
  const explicit = asGrade(input.grade);
  if (explicit) return explicit;
  return defaultGradeForLevel(Number(input.difficulty) || 1);
}
