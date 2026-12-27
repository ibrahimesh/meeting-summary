import { summarize } from "@/lib/summarize";
import { MAX_TEXT_LENGTH } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  // Страница проверяет то же самое, но запрос могут прислать и мимо неё.
  if (!text) return fail(400, "Вставьте текст встречи.");
  if (text.length > MAX_TEXT_LENGTH) return fail(413, "Текст слишком длинный. Разделите его на части.");

  try {
    return Response.json(await summarize(text));
  } catch (error) {
    // Текст встречи в журнал не пишем, там могут быть личные данные.
    console.error("Не удалось обработать встречу:", error instanceof Error ? error.name : "неизвестная ошибка");
    if (isRateLimit(error)) return fail(429, "Сейчас слишком много запросов. Подождите минуту и повторите.");
    return fail(502, "Не получилось обработать встречу. Текст на месте, попробуйте ещё раз.");
  }
}

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

/** Библиотека после повторов прячет исходную ошибку внутрь новой. */
function isRateLimit(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  if ("statusCode" in error && error.statusCode === 429) return true;
  if ("lastError" in error) return isRateLimit(error.lastError);
  return false;
}
