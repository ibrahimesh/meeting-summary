"use client";

import { useRef, useState } from "react";
import { MeetingForm } from "@/components/meeting-form";
import { MeetingText } from "@/components/meeting-text";
import { Loading } from "@/components/loading";
import { Result } from "@/components/result";
import { MAX_TEXT_LENGTH, type MeetingResult } from "@/lib/types";

type State =
  | { step: "edit"; error?: string; canRetry?: boolean }
  | { step: "loading" }
  | { step: "done"; result: MeetingResult };

const NO_CONNECTION = "Нет связи с сервером. Текст на месте, проверьте интернет и повторите.";

export default function Page() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ step: "edit" });
  const [activeTask, setActiveTask] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  async function submit() {
    if (!text.trim()) return reject("Сначала вставьте текст встречи.");
    if (text.trim().length > MAX_TEXT_LENGTH) return reject("Текст слишком длинный. Разделите его на части.");

    setState({ step: "loading" });
    setActiveTask(null);
    try {
      const response = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data) setState({ step: "done", result: data });
      else setState({ step: "edit", error: data?.error ?? NO_CONNECTION, canRetry: true });
    } catch {
      setState({ step: "edit", error: NO_CONNECTION, canRetry: true });
    }
  }

  function reject(error: string) {
    setState({ step: "edit", error });
    field.current?.focus();
  }

  function change(value: string) {
    setText(value);
    if (state.step === "edit" && state.error) setState({ step: "edit" });
  }

  function startOver() {
    setText("");
    setState({ step: "edit" });
  }

  return (
    <main className={state.step === "edit" ? "page" : "page page-split"}>
      <header>
        <h1>Итоги встречи</h1>
        {state.step === "edit" && (
          <p>Вставьте расшифровку разговора. Получите короткое резюме и задачи: кто, что и к какому сроку.</p>
        )}
      </header>

      {state.step === "edit" && (
        <MeetingForm
          field={field}
          text={text}
          error={state.error}
          canRetry={state.canRetry}
          onChange={change}
          onSubmit={submit}
        />
      )}
      {state.step === "loading" && (
        <>
          <Loading />
          <MeetingText text={text} tasks={[]} activeTask={null} />
        </>
      )}
      {state.step === "done" && (
        <>
          <Result
            result={state.result}
            activeTask={activeTask}
            onSelect={setActiveTask}
            onStartOver={startOver}
          />
          <MeetingText
            text={text}
            tasks={state.result.tasks}
            activeTask={activeTask}
            onEdit={() => setState({ step: "edit" })}
          />
        </>
      )}
    </main>
  );
}
