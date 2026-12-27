import { describe, expect, it } from "vitest";
import { checkTasks } from "@/lib/check-tasks";
import type { Task } from "@/lib/types";

const TEXT = "Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борису надо проверить форму до 15 мая.";

const check = (task: Partial<Task>, text = TEXT) =>
  checkTasks(text, [{ title: "Сделать", owner: null, due: null, quotes: [], ...task }])[0];

describe("checkTasks", () => {
  it("оставляет имя и срок, которые назвали на встрече", () => {
    const task = check({ owner: "Борис", due: "до 15 мая", quotes: ["Борису надо проверить форму до 15 мая"] });
    expect(task).toMatchObject({ owner: "Борис", due: "до 15 мая" });
  });

  it("убирает день выпуска, если модель записала его сроком задачи", () => {
    expect(check({ owner: "Аня", due: "пятница", quotes: ["Аня подготовит макет"] })).toMatchObject({
      owner: "Аня",
      due: null,
    });
  });

  it("убирает придуманного ответственного", () => {
    expect(check({ owner: "Сергей", quotes: ["Аня подготовит макет"] }).owner).toBeNull();
  });

  it("убирает срок с другим числом", () => {
    expect(check({ due: "до 16 мая", quotes: ["проверить форму до 15 мая"] }).due).toBeNull();
  });

  it("убирает цитату, которой нет в тексте, и срок вместе с ней", () => {
    expect(check({ due: "пятница", quotes: ["Аня сделает макет в пятницу"] })).toMatchObject({ due: null, quotes: [] });
  });

  it("находит имя перед репликой, даже если его нет в цитате", () => {
    const task = check({ owner: "Илья", due: "до среды", quotes: ["исправлю до среды"] }, "Илья: Я исправлю до среды.");
    expect(task).toMatchObject({ owner: "Илья", due: "до среды" });
  });

  it("пропускает задачу без названия", () => {
    expect(check({ title: "  " })).toBeUndefined();
  });
});
