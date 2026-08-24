import { Reveal } from "./Reveal.tsx";

const FACTS = [
  "Reads title, company, and work type",
  "Fills down payment and schedule",
  "Flags missing contract items",
] as const;

export function Facts() {
  return (
    <section className="facts" id="facts">
      <Reveal>
        <ol className="facts-list">
          {FACTS.map((fact, index) => (
            <li key={fact} className="fact">
              <span className="fact-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p>{fact}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
