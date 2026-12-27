import { useEffect, useRef, useState } from "react";
import { ownerColors } from "@/lib/owner-colors";
import { toPlainText } from "@/lib/to-plain-text";
import type { MeetingResult } from "@/lib/types";

type Props = {
  result: MeetingResult;
  activeTask: number | null;
  onSelect: (task: number | null) => void;
  onStartOver: () => void;
};

export function Result({ result, activeTask, onSelect, onStartOver }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const colors = ownerColors(result.tasks);

  // Чтобы программа чтения с экрана и клавиатура сразу оказались у результата.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <section className="result">
      <h2 ref={heading} tabIndex={-1}>
        Резюме встречи
      </h2>
      <p className="summary">{result.summary}</p>

      <h2>Задачи</h2>
      {result.tasks.length === 0 ? (
        <p className="empty">На этой встрече задачи не обсуждали.</p>
      ) : (
        <ul className="tasks">
          {result.tasks.map((task, index) => {
            const open = activeTask === index;
            return (
              <li key={index} data-color={task.owner ? colors.get(task.owner) : 0}>
                <button type="button" aria-expanded={open} onClick={() => onSelect(open ? null : index)}>
                  <span className="who">
                    {task.owner ? <mark>{task.owner}</mark> : "Ответственного не назвали"}
                  </span>
                  <span className="what">{task.title}</span>
                  {task.due && <span className="due">Срок: {task.due}</span>}
                </button>
                {open && (
                  <div className="source">
                    {task.quotes.length > 0
                      ? task.quotes.map((quote) => <blockquote key={quote}>{quote}</blockquote>)
                      : "Дословно в тексте не нашлось. Проверьте эту задачу."}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="actions">
        <CopyButton text={toPlainText(result)} />
        <button type="button" className="quiet" onClick={onStartOver}>
          Новая встреча
        </button>
      </div>
    </section>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Скопировать итоги");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Скопировано");
    } catch {
      setLabel("Не получилось скопировать");
    }
    setTimeout(() => setLabel("Скопировать итоги"), 2000);
  }

  return (
    <button type="button" className="primary" onClick={copy}>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
