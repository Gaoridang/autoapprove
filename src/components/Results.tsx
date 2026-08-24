import {
  DEMO_VALUES,
  FIELD_LABELS,
  MISSING_CONTRACT_ITEMS,
} from "../demo.ts";
import { AUTO_DURATION_MS, MANUAL_DURATION_MS } from "../timing.ts";
import { PerformanceCard } from "./PerformanceCard.tsx";
import { Reveal } from "./Reveal.tsx";

const READ_FIELDS = ["title", "company", "workType"] as const;
const PAY_FIELDS = ["downPayment", "schedule"] as const;

export function Results() {
  return (
    <section className="results" id="results">
      <Reveal>
        <div className="results-grid">
          <article className="result-card">
            <p className="result-kicker">From the packet</p>
            <ul className="result-rows">
              {READ_FIELDS.map((id) => (
                <li key={id} className="result-row">
                  <span>{FIELD_LABELS[id]}</span>
                  <strong>{DEMO_VALUES[id]}</strong>
                </li>
              ))}
            </ul>
          </article>

          <article className="result-card">
            <p className="result-kicker">On the form</p>
            <ul className="result-stats">
              {PAY_FIELDS.map((id) => (
                <li key={id}>
                  <span>{FIELD_LABELS[id]}</span>
                  <p className="result-stat">{DEMO_VALUES[id]}</p>
                </li>
              ))}
            </ul>
          </article>

          <article className="result-card">
            <p className="result-kicker">Contract check</p>
            <p className="result-stat">{DEMO_VALUES.contractCheck}</p>
            <ul className="result-missing">
              {MISSING_CONTRACT_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <PerformanceCard
            manualMs={MANUAL_DURATION_MS}
            autoMs={AUTO_DURATION_MS}
          />
        </div>
      </Reveal>
    </section>
  );
}
