import {
  defaultGradeForLevel,
  isGrade,
  type AppLevel,
  type Grade,
} from "@/lib/curriculum/levels";

export type CurriculumBrief = {
  grade: Grade;
  level: AppLevel;
  textComplexity: string;
  sentenceStructures: string[];
  vocabulary: string;
  textTypes: string[];
  themes: string[];
  captionTarget: { min: number; max: number };
  sampleExpectations: string[];
};

const BRIEFS: Record<Grade, CurriculumBrief> = {
  1: {
    grade: 1,
    level: 1,
    textComplexity:
      "Very short, simple sentences (one clause). Repetition and predictable patterns; heavy visual support.",
    sentenceStructures: [
      "present tense",
      "c'est / il y a",
      "je suis / j'ai",
      "simple questions with qui, quoi, où",
      "repetition",
    ],
    vocabulary:
      "High-frequency, concrete words: colours, numbers, family, school, and daily routines.",
    textTypes: [
      "picture book",
      "comptine / rhyme",
      "pattern book",
      "simple personal account",
    ],
    themes: [
      "family",
      "friends",
      "school",
      "daily routines",
      "signs in the community",
    ],
    captionTarget: { min: 4, max: 8 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: understand familiar words and expressions in everyday texts, with contextual and visual support",
      "D1.2 Writing in a Variety of Forms: write about themselves, friends, family, and their immediate environment following models",
    ],
  },
  2: {
    grade: 2,
    level: 1,
    textComplexity:
      "Short, simple sentences, sometimes joined with et or mais. Familiar everyday topics with visual support.",
    sentenceStructures: [
      "present tense",
      "aller + infinitive (near future)",
      "basic passé composé",
      "simple adjectives and agreement",
      "simple questions",
    ],
    vocabulary:
      "Everyday vocabulary and familiar expressions; some synonyms; words for celebrations and feelings.",
    textTypes: [
      "picture book",
      "poem",
      "personal recount",
      "procedural text",
      "greeting card",
    ],
    themes: [
      "family celebrations",
      "personal experiences",
      "friends",
      "school",
      "feelings",
    ],
    captionTarget: { min: 5, max: 9 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: understand texts about everyday topics, using personal experience and visual support",
      "D1.4 Using Stylistic Elements: begin to establish voice with rhyme, repetition, and words that convey feeling",
    ],
  },
  3: {
    grade: 3,
    level: 1,
    textComplexity:
      "Simple and compound sentences with common connectors. Everyday topics; some academic vocabulary with support.",
    sentenceStructures: [
      "present tense",
      "passé composé",
      "futur proche",
      "et / mais / parce que",
      "adjective agreement",
    ],
    vocabulary:
      "Topic word banks, cognates, and context clues; synonyms for common words such as dit, grand, personne.",
    textTypes: [
      "personal recount",
      "book review",
      "poem",
      "survey or graph description",
      "simple narrative",
    ],
    themes: [
      "school activities",
      "friendship",
      "community",
      "books and reading",
      "personal opinions",
    ],
    captionTarget: { min: 6, max: 11 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: compare personal opinions to an author's viewpoint in everyday texts",
      "D1.4 Using Stylistic Elements: use varied sentence structures and verbs of conviction such as devoir and croire",
    ],
  },
  4: {
    grade: 4,
    level: 2,
    textComplexity:
      "Short connected paragraphs; compound and complex sentences; familiar, academic, and personally relevant topics with visual support.",
    sentenceStructures: [
      "present tense",
      "passé composé",
      "imparfait (introduced)",
      "futur simple / futur proche",
      "sequencing words: d'abord, ensuite, enfin",
    ],
    vocabulary:
      "Subject-specific terms; prefixes and suffixes; a personal dictionary; adjectives and adverbs for description.",
    textTypes: [
      "narrative",
      "alternative ending to a tale",
      "journal / diary entry",
      "instructions",
      "short report",
    ],
    themes: [
      "folktales and legends",
      "healthy living",
      "school and community",
      "personal experiences",
    ],
    captionTarget: { min: 8, max: 13 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: understand a variety of texts about familiar, academic, and personally relevant topics",
      "D1.4 Using Stylistic Elements: use adjectives and adverbs to describe characters, setting, and events",
    ],
  },
  5: {
    grade: 5,
    level: 2,
    textComplexity:
      "Connected paragraphs with varied sentence length; familiar, academic, and personally relevant topics.",
    sentenceStructures: [
      "passé composé vs imparfait",
      "futur simple",
      "comparatives",
      "similes and metaphors",
      "relative clauses with qui / que",
    ],
    vocabulary:
      "Topic-specific vocabulary; thesaurus and word webs; descriptive and comparative language.",
    textTypes: [
      "short story",
      "report",
      "newspaper article",
      "email",
      "narrative",
    ],
    themes: [
      "traditional and Aboriginal tales",
      "healthy living",
      "heroes",
      "environment",
      "media",
    ],
    captionTarget: { min: 9, max: 15 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: explain characters' points of view in traditional tales and other texts",
      "D1.4 Using Stylistic Elements: use comparative adjectives and adverbs, similes, and metaphors to describe",
    ],
  },
  6: {
    grade: 6,
    level: 2,
    textComplexity:
      "Multi-clause sentences with varied length; explicit meaning with some implied meaning; academic topics.",
    sentenceStructures: [
      "varied tenses",
      "object pronouns",
      "connectors: puisque, alors que, cependant",
      "persuasive language",
      "personification",
    ],
    vocabulary:
      "Regular and irregular adjectives and adverbs; thesaurus; subject-specific terminology.",
    textTypes: [
      "myth",
      "biography",
      "advertisement",
      "article",
      "graphic text",
      "persuasive text",
    ],
    themes: [
      "current and historical events",
      "media awareness",
      "community issues",
      "healthy living",
    ],
    captionTarget: { min: 10, max: 17 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: compare and contrast characters and ideas across texts",
      "D1.4 Using Stylistic Elements: vary sentence length and type; use persuasive language and personification",
    ],
  },
  7: {
    grade: 7,
    level: 3,
    textComplexity:
      "Increasingly complex texts; longer sentences; explicit and implicit messages; academic and personally relevant topics.",
    sentenceStructures: [
      "varied tenses including conditional",
      "complex and relative clauses",
      "cohesive connectors",
      "idiomatic expressions (introduced)",
    ],
    vocabulary:
      "Increasingly complex vocabulary; idioms; precise word choice; subject terminology.",
    textTypes: [
      "novel or short story",
      "literature circle response",
      "online post",
      "article",
      "poetry or song lyrics",
    ],
    themes: [
      "global issues",
      "identity",
      "literature",
      "media",
      "health",
    ],
    captionTarget: { min: 12, max: 20 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: infer intended audience and implicit messages in a variety of texts",
      "D1.4 Using Stylistic Elements: select words and expressions to share personal responses to a global issue",
    ],
  },
  8: {
    grade: 8,
    level: 3,
    textComplexity:
      "Complex, varied sentences; explicit and implicit meaning; nuanced tone; academic and personally relevant topics.",
    sentenceStructures: [
      "full tense range including conditional and subjunctive exposure",
      "complex clauses",
      "cohesive devices",
      "idioms and figurative language",
    ],
    vocabulary:
      "Specialized and technical vocabulary; idioms; word origins; precise and emotive word choice.",
    textTypes: [
      "memoir",
      "report",
      "article",
      "online media",
      "comic strip",
      "persuasive or argumentative text",
    ],
    themes: [
      "social and political issues",
      "current events",
      "environment",
      "identity",
      "future pathways",
    ],
    captionTarget: { min: 14, max: 24 },
    sampleExpectations: [
      "C1.2 Reading for Meaning: understand intent and meaning in increasingly complex texts, including implicit messages",
      "D1.4 Using Stylistic Elements: use comparison, specialized vocabulary, and figurative language such as idioms",
    ],
  },
};

export function getFrenchImmersionBrief(
  grade: number | null | undefined,
  level: number
): CurriculumBrief {
  const resolved = isGrade(grade) ? grade : defaultGradeForLevel(level);
  return BRIEFS[resolved];
}

export function buildCurriculumPrompt(brief: CurriculumBrief): string {
  return `Ontario French Immersion alignment — Grade ${brief.grade} (app level ${brief.level}):
- Sentence complexity: ${brief.textComplexity}
- Grammar and structures: ${brief.sentenceStructures.join("; ")}
- Vocabulary: ${brief.vocabulary}
- Curriculum text forms to draw on (inspiration only; still write an illustrated picture-book narrative): ${brief.textTypes.join(", ")}
- Themes, where they fit the title and description: ${brief.themes.join(", ")}
- Subtitle length: ${brief.captionTarget.min}–${brief.captionTarget.max} words per scene, one sentence each.
- Reference expectations: ${brief.sampleExpectations.join("; ")}
Follow these grade-level expectations for complexity, vocabulary, and content. They take precedence over the generic difficulty guidance above, but do not quote or summarize the curriculum in the output.`;
}
