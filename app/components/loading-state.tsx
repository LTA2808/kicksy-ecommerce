export default function LoadingState({ label }: { label: string }) {
  return (
    <main className="route-loading" role="status" aria-live="polite">
      <span className="loading-mark" aria-hidden="true">
        ✳
      </span>
      <p className="eyebrow">KICKSY · DEMO</p>
      <p>{label}</p>
    </main>
  );
}
