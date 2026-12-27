import type { Task } from "./types";

const COLOR_COUNT = 6;

/** Каждому ответственному свой маркер. Номер цвета, а сами цвета лежат в globals.css. */
export function ownerColors(tasks: Task[]): Map<string, number> {
  const owners = [...new Set(tasks.flatMap((task) => task.owner ?? []))];
  return new Map(owners.map((owner, index) => [owner, (index % COLOR_COUNT) + 1]));
}
