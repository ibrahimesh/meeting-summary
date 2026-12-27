import type { MeetingResult } from "./types";

/** Итоги обычным текстом, чтобы вставить их в чат или письмо. */
export function toPlainText({ summary, tasks }: MeetingResult): string {
  const lines = tasks.map(({ title, owner, due }) => {
    const name = owner ? `${owner}: ` : "";
    const date = due ? ` (срок: ${due})` : "";
    return `- ${name}${title}${date}`;
  });
  return `Резюме встречи\n${summary}\n\nЗадачи\n${lines.join("\n") || "Задач на встрече не было."}`;
}
