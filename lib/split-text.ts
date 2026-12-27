import { findQuote } from "./find-quote";
import type { Task } from "./types";

export type Piece = { text: string; task: number | null };

/** Режет текст встречи на куски: обычные и те, из которых взята задача. */
export function splitText(text: string, tasks: Task[]): Piece[] {
  const ranges = tasks
    .flatMap((task, index) => task.quotes.map((quote) => ({ index, range: findQuote(text, quote) })))
    .flatMap(({ index, range }) => (range ? [{ index, ...range }] : []))
    .sort((a, b) => a.start - b.start);

  const pieces: Piece[] = [];
  let position = 0;
  for (const { index, start, end } of ranges) {
    const from = Math.max(start, position); // одну фразу двумя цветами не красим
    if (from >= end) continue;
    if (from > position) pieces.push({ text: text.slice(position, from), task: null });
    pieces.push({ text: text.slice(from, end), task: index });
    position = end;
  }
  if (position < text.length) pieces.push({ text: text.slice(position), task: null });
  return pieces;
}
