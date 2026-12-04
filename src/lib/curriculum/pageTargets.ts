import type { AppLevel, Grade } from "@/lib/curriculum/levels";

const PAGE_TARGETS: Record<Grade, { min: number; max: number }> = {
  1: { min: 5, max: 6 },
  2: { min: 5, max: 7 },
  3: { min: 6, max: 8 },
  4: { min: 7, max: 9 },
  5: { min: 8, max: 10 },
  6: { min: 9, max: 11 },
  7: { min: 10, max: 13 },
  8: { min: 12, max: 15 },
};

const LEVEL_TARGETS: Record<AppLevel, { min: number; max: number }> = {
  1: { min: 5, max: 7 },
  2: { min: 8, max: 11 },
  3: { min: 12, max: 15 },
};

export function pageTargetForGrade(grade: Grade): { min: number; max: number } {
  return PAGE_TARGETS[grade];
}

export function pageTargetForLevel(level: number): { min: number; max: number } {
  const clamped = Math.max(1, Math.min(3, Math.round(level))) as AppLevel;
  return LEVEL_TARGETS[clamped];
}
