import {
  formatClock,
  savedMs,
  timesFaster,
} from "../timing.ts";

type PerformanceCardProps = {
  manualMs: number;
  autoMs: number;
};

export function PerformanceCard({ manualMs, autoMs }: PerformanceCardProps) {
  const saved = savedMs(manualMs, autoMs);
  const faster = timesFaster(manualMs, autoMs);
  const savedLabel =
    faster > 0
      ? `${formatClock(saved)}, ${faster}x faster`
      : formatClock(saved);

  return (
    <aside className="perf-card">
      <p className="perf-kicker">This form</p>
      <dl className="perf-list">
        <div className="perf-row">
          <dt>Manual</dt>
          <dd>{formatClock(manualMs)}</dd>
        </div>
        <div className="perf-row">
          <dt>Auto</dt>
          <dd>{formatClock(autoMs)}</dd>
        </div>
        <div className="perf-row">
          <dt>Saved</dt>
          <dd>{savedLabel}</dd>
        </div>
      </dl>
    </aside>
  );
}
