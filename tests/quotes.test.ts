import { describe, expect, it } from "vitest";
import { findQuote } from "@/lib/find-quote";
import { splitText } from "@/lib/split-text";

const task = (...quotes: string[]) => ({ title: "Задача", owner: null, due: null, quotes });

describe("findQuote", () => {
  it("не обращает внимания на пробелы, кавычки, регистр и «ё»", () => {
    const text = "Итак.\nВсё   готово по «Кабинету», Аня.";
    const range = findQuote(text, 'все готово по "кабинету"')!;
    expect(text.slice(range.start, range.end)).toBe("Всё   готово по «Кабинету»");
  });

  it("возвращает null, если цитаты нет или она пустая", () => {
    expect(findQuote("Аня рисует макет", "Борис рисует макет")).toBeNull();
    expect(findQuote("Аня рисует макет", " ")).toBeNull();
  });
});

describe("splitText", () => {
  it("не теряет и не повторяет текст, даже если цитаты пересекаются", () => {
    const text = "Аня сделает макет до среды. Борис проверит.";
    const pieces = splitText(text, [task("Аня сделает макет"), task("макет до среды", "Борис проверит")]);
    expect(pieces.map((piece) => piece.text).join("")).toBe(text);
    expect(pieces.filter((piece) => piece.task !== null)).toEqual([
      { text: "Аня сделает макет", task: 0 },
      { text: " до среды", task: 1 },
      { text: "Борис проверит", task: 1 },
    ]);
  });
});
