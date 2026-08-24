import { useState } from "react";
import { Audience } from "./components/Audience.tsx";
import { Comparison } from "./components/Comparison.tsx";
import { FinalCta } from "./components/FinalCta.tsx";
import { Hero } from "./components/Hero.tsx";
import { Masthead } from "./components/Masthead.tsx";
import { Results } from "./components/Results.tsx";
import { loadSamplePdf } from "./pdf.ts";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [playId, setPlayId] = useState(0);

  const onFile = (next: File) => {
    setFile(next);
    setPlayId((current) => current + 1);
  };

  const onSample = () => {
    void loadSamplePdf()
      .then((sample) => {
        onFile(sample);
        document
          .getElementById("try-packet")
          ?.scrollIntoView({ behavior: "smooth" });
      })
      .catch(() => {
        // The sample lives in public/. If it fails to load, stay put.
      });
  };

  return (
    <div className="page">
      <Masthead />
      <Comparison />
      <Results />
      <Hero file={file} playId={playId} onFile={onFile} onSample={onSample} />
      <Audience />
      <FinalCta onSample={onSample} />
    </div>
  );
}
