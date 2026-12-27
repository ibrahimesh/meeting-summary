import type { RefObject } from "react";
import { EXAMPLE } from "@/lib/example";
import { MAX_TEXT_LENGTH } from "@/lib/types";

type Props = {
  field: RefObject<HTMLTextAreaElement | null>;
  text: string;
  error?: string;
  canRetry?: boolean;
  onChange: (text: string) => void;
  onSubmit: () => void;
};

export function MeetingForm({ field, text, error, canRetry, onChange, onSubmit }: Props) {
  const length = text.trim().length;

  return (
    <form
      className="paper form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor="meeting">Текст встречи</label>
      <textarea
        id="meeting"
        ref={field}
        value={text}
        placeholder="Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму."
        aria-invalid={error !== undefined && !canRetry}
        aria-describedby={error ? "error" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {length > MAX_TEXT_LENGTH * 0.9 && (
        <p className="counter">
          {length.toLocaleString("ru")} из {MAX_TEXT_LENGTH.toLocaleString("ru")} знаков
        </p>
      )}
      {error && (
        <p className="error" id="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="primary">{canRetry ? "Повторить" : "Собрать итоги"}</button>
        {!text && (
          <button type="button" className="quiet" onClick={() => onChange(EXAMPLE)}>
            Вставить пример
          </button>
        )}
      </div>
      <p className="note">Текст обработает внешняя языковая модель. Приложение его не хранит.</p>
    </form>
  );
}
