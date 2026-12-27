export function Loading() {
  return (
    <section className="result loading" role="status">
      <h2>Читаю встречу</h2>
      <p>Обычно это занимает несколько секунд.</p>
      <div className="sweep" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </section>
  );
}
