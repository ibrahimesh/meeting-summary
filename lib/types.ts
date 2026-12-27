export type Task = {
  title: string;
  owner: string | null;
  due: string | null;
  /** Фрагменты встречи, из которых взята задача. Пусто, если в тексте их не нашли. */
  quotes: string[];
};

export type MeetingResult = { summary: string; tasks: Task[] };

export const MAX_TEXT_LENGTH = 40_000;
