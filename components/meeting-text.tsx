import { useEffect, useRef } from "react";
import { ownerColors } from "@/lib/owner-colors";
import { splitText } from "@/lib/split-text";
import type { Task } from "@/lib/types";

type Props = {
  text: string;
  tasks: Task[];
  activeTask: number | null;
  onEdit?: () => void;
};

/** Текст встречи, где маркером отмечено, откуда взята каждая задача. */
export function MeetingText({ text, tasks, activeTask, onEdit }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const colors = ownerColors(tasks);

  // Двигаем только сам текст, а не всю страницу.
  useEffect(() => {
    const mark = box.current?.querySelector<HTMLElement>("mark[data-active=true]");
    if (mark && box.current) {
      box.current.scrollTo({ top: mark.offsetTop - box.current.clientHeight / 3, behavior: "smooth" });
    }
  }, [activeTask]);

  return (
    <section className="paper source-text" aria-label="Текст встречи">
      <div className="text" ref={box} tabIndex={0}>
        {splitText(text, tasks).map((piece, index) => {
          if (piece.task === null) return piece.text;
          const owner = tasks[piece.task].owner;
          return (
            <mark key={index} data-color={owner ? colors.get(owner) : 0} data-active={piece.task === activeTask}>
              {piece.text}
            </mark>
          );
        })}
      </div>
      {onEdit && (
        <button type="button" className="quiet" onClick={onEdit}>
          Изменить текст
        </button>
      )}
    </section>
  );
}
