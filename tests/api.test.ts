import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/summary/route";
import * as summary from "@/lib/summarize";
import { MAX_TEXT_LENGTH } from "@/lib/types";

const send = (body: unknown) =>
  POST(new Request("http://localhost/api/summary", { method: "POST", body: JSON.stringify(body) }));

const modelAnswering = (text: string) =>
  new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: "text", text }],
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
        outputTokens: { total: 1, text: 1, reasoning: undefined },
      },
      warnings: [],
    }),
  });

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/summary", () => {
  it("не обращается к модели без текста и со слишком длинным текстом", async () => {
    const summarize = vi.spyOn(summary, "summarize");
    expect((await send({ text: "  \n " })).status).toBe(400);
    expect((await send({ text: 5 })).status).toBe(400);
    expect((await send({ text: "а".repeat(MAX_TEXT_LENGTH + 1) })).status).toBe(413);
    expect(summarize).not.toHaveBeenCalled();
  });

  it("возвращает итоги", async () => {
    vi.spyOn(summary, "summarize").mockResolvedValue({ summary: "Обсудили запуск.", tasks: [] });
    const response = await send({ text: "Привет" });
    expect(await response.json()).toEqual({ summary: "Обсудили запуск.", tasks: [] });
  });

  it("объясняет ошибки и не показывает их подробности", async () => {
    const summarize = vi.spyOn(summary, "summarize").mockRejectedValue(new Error("секретные подробности"));
    const failed = await send({ text: "Привет" });
    expect(failed.status).toBe(502);
    expect(JSON.stringify(await failed.json())).not.toContain("секретные");

    summarize.mockRejectedValue({ lastError: { statusCode: 429 } });
    expect((await send({ text: "Привет" })).status).toBe(429);
  });
});

describe("summarize", () => {
  it("проверяет ответ модели по тексту встречи", async () => {
    const model = modelAnswering(
      JSON.stringify({
        language: "русский",
        summary: " Команда договорилась выпустить первую версию в пятницу. ",
        tasks: [{ title: "Подготовить макет", owner: "Аня", due: "пятница", quotes: ["Аня подготовит макет"] }],
      }),
    );
    const result = await summary.summarize("Договорились выпустить первую версию в пятницу. Аня подготовит макет.", model);
    expect(result).toEqual({
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      tasks: [{ title: "Подготовить макет", owner: "Аня", due: null, quotes: ["Аня подготовит макет"] }],
    });
  });

  it("не принимает ответ не по схеме", async () => {
    await expect(summary.summarize("Привет", modelAnswering("Вот итоги!"))).rejects.toThrow();
  });
});
