import { findQuote } from "./find-quote";
import type { Task } from "./types";

/**
 * Модель может придумать ответственного или срок. Поэтому каждый ответ сверяем
 * с текстом встречи обычным кодом и убираем то, чего там нет.
 */
export function checkTasks(text: string, tasks: Task[]): Task[] {
  return tasks
    .filter((task) => task.title.trim() !== "")
    .map((task) => {
      const quotes = task.quotes.filter((quote) => findQuote(text, quote));
      return {
        title: task.title.trim(),
        // Имя ищем во всём тексте: в расшифровке оно часто стоит перед репликой.
        owner: isMentioned(task.owner, text) ? task.owner!.trim() : null,
        // Срок ищем только в цитате: дата рядом может относиться к другой задаче.
        due: isMentioned(task.due, quotes.join(" ")) ? task.due!.trim() : null,
        quotes,
      };
    });
}

/** Все важные слова значения есть в источнике. Окончания не важны: «Аня» и «Ане». */
function isMentioned(value: string | null, source: string): boolean {
  const important = words(value ?? "").filter((word) => word.length > 2 || /\d/.test(word));
  const known = words(source);
  return important.length > 0 && important.every((word) => known.some((other) => sameWord(word, other)));
}

function sameWord(a: string, b: string): boolean {
  if (/\d/.test(a)) return a === b;
  const stem = a.slice(0, Math.max(2, a.length - 2));
  return b.startsWith(stem) && Math.abs(a.length - b.length) <= 3;
}

function words(text: string): string[] {
  return text.toLowerCase().replaceAll("ё", "е").match(/[\p{L}\d]+/gu) ?? [];
}
