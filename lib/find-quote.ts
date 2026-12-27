export type Range = { start: number; end: number };

/**
 * Ищет цитату в тексте. Модель может поменять пробелы, кавычки, регистр или «ё»,
 * поэтому сравниваем упрощённые строки, а возвращаем место в исходном тексте.
 */
export function findQuote(text: string, quote: string): Range | null {
  const source = simplify(text);
  const target = simplify(quote).value.trim();
  if (target.length < 3) return null;

  const index = source.value.indexOf(target);
  if (index === -1) return null;
  return {
    start: source.positions[index],
    end: source.positions[index + target.length - 1] + 1,
  };
}

function simplify(text: string) {
  let value = "";
  const positions: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let char = text[i];
    if (/\s/.test(char)) {
      if (value.endsWith(" ")) continue;
      char = " ";
    } else if ("«»“”„".includes(char)) char = '"';
    else if ("–—".includes(char)) char = "-";
    else {
      const lower = char.toLowerCase();
      // У редких букв строчная форма длиннее, тогда позиции бы съехали.
      if (lower.length === 1) char = lower === "ё" ? "е" : lower;
    }
    value += char;
    positions.push(i);
  }
  return { value, positions };
}
