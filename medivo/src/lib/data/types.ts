export type StudyYear = 1 | 2 | 3;

export type Course = {
  id: string;
  slug: string;
  title: string;
  studyYear: number;
  /** Null when the EC value has not been verified yet. */
  ec: number | null;
  /** Length in weeks, for a university that gives no EC per course. */
  weeks: number | null;
  description: string | null;
  university: string;
  /** For titles: "Geneeskunde Leiden". */
  place: string;
  /** Address of the course overview this course belongs to. */
  overviewPath: string;
  program: string;
  /** Photograph from the database; most courses take theirs from lib/course-visuals. */
  image: string | null;
  /** Not public yet: only admins see this course. */
  hidden: boolean;
};

export type Topic = {
  id: string;
  parentId: string | null;
  slug: string;
  title: string;
  sortOrder: number;
};

export type TopicNode = Topic & { children: Topic[] };

export type LearningObjective = { id: string; topicId: string; body: string; source: string | null };

export type ExamPart = { label: string; points: number };

export type Exam = {
  id: string;
  examYear: number | null;
  examType: "regular" | "resit" | "midterm" | "practice";
  title: string | null;
  questionCount: number | null;
  /** Opbouw volgens de toetsmatrijs (onderdelen met punten); leeg als onbekend. */
  structure: ExamPart[];
  hasExplanations: boolean;
  /** Storage path of the exam appendix (formulas, reference values) students may consult during the exam. */
  appendixPath: string | null;
  source: string;
};
