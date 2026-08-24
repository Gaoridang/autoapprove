import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  DEMO_VALUES,
  FIELD_IDS,
  emptyValues,
  filledValues,
  isFormComplete,
  type FormFieldId,
  type FormValues,
} from "../demo.ts";
import { isAbortError, wait } from "../wait.ts";
import { ApprovalForm } from "./ApprovalForm.tsx";
import { DropZone } from "./DropZone.tsx";
import { PdfChip } from "./PdfChip.tsx";

type HeroProps = {
  file: File | null;
  playId: number;
  onFile: (file: File) => void;
  onSample: () => void;
};

type HeroFill = {
  values: FormValues;
  activeField: FormFieldId | null;
  revealMissing: boolean;
  pdfLanded: boolean;
};

const EMPTY_FILL: HeroFill = {
  values: {
    title: "",
    company: "",
    workType: "",
    schedule: "",
    downPayment: "",
    contractCheck: "",
  },
  activeField: null,
  revealMissing: false,
  pdfLanded: false,
};

export function Hero({ file, playId, onFile, onSample }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const [fill, setFill] = useState<HeroFill>(EMPTY_FILL);

  useEffect(() => {
    if (!file || reduceMotion) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const run = async () => {
      await wait(16, signal);
      setFill(EMPTY_FILL);
      await wait(80, signal);
      setFill({
        values: emptyValues(),
        activeField: null,
        revealMissing: false,
        pdfLanded: true,
      });
      await wait(420, signal);
      let values = emptyValues();
      for (const id of FIELD_IDS) {
        values = { ...values, [id]: DEMO_VALUES[id] };
        setFill({
          values,
          activeField: id,
          revealMissing: id === "contractCheck",
          pdfLanded: true,
        });
        await wait(130, signal);
      }
      setFill({
        values,
        activeField: null,
        revealMissing: true,
        pdfLanded: true,
      });
    };

    run().catch((error: unknown) => {
      if (!isAbortError(error)) {
        throw error;
      }
    });

    return () => {
      controller.abort();
    };
  }, [file, playId, reduceMotion]);

  const hasFile = file !== null;
  const shown: HeroFill = !hasFile
    ? EMPTY_FILL
    : reduceMotion
      ? {
          values: filledValues(),
          activeField: null,
          revealMissing: true,
          pdfLanded: true,
        }
      : fill;

  return (
    <header className="hero" id="hero">
      <motion.div
        className="hero-copy"
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="hero-name">AutoApprove</h1>
        <p className="hero-tag">
          Drop the PDF.
          <br />
          The form fills itself.
        </p>
      </motion.div>

      <div className={hasFile ? "hero-stage has-file" : "hero-stage"}>
        <DropZone
          onFile={onFile}
          onSample={onSample}
          fileName={file?.name ?? null}
        />
        {hasFile ? (
          <div className="hero-form-wrap">
            <PdfChip landed={shown.pdfLanded} fileName={file.name} />
            <ApprovalForm
              values={shown.values}
              activeField={shown.activeField}
              showCaret={false}
              revealMissingItems={shown.revealMissing}
              tone="auto"
              complete={isFormComplete(shown.values)}
            />
          </div>
        ) : null}
      </div>
    </header>
  );
}
