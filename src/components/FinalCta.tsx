import { Reveal } from "./Reveal.tsx";

type FinalCtaProps = {
  onSample: () => void;
};

export function FinalCta({ onSample }: FinalCtaProps) {
  return (
    <section className="final-cta" id="try">
      <Reveal>
        <p className="final-cta-line">Drop the PDF. The form fills itself.</p>
        <button className="btn btn-large" type="button" onClick={onSample}>
          Try a sample PDF
        </button>
      </Reveal>
    </section>
  );
}
