import { useEffect, useRef, useState, type Ref } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  DEMO_VALUES,
  FIELD_IDS,
  SAMPLE_PDF_NAME,
  emptyValues,
  isFormComplete,
  type FormFieldId,
  type FormValues,
} from "../demo.ts";
import { isAbortError, wait } from "../wait.ts";
import { ApprovalForm } from "./ApprovalForm.tsx";
import { PdfChip } from "./PdfChip.tsx";
import { PointerCursor, type PointerCursorState } from "./PointerCursor.tsx";

const HIDDEN_CURSOR: PointerCursorState = {
  visible: false,
  pressed: false,
  x: 36,
  y: 72,
};

type LaneState = {
  values: FormValues;
  active: FormFieldId | null;
  missing: boolean;
};

const EMPTY_LANE: LaneState = {
  values: {
    title: "",
    company: "",
    workType: "",
    schedule: "",
    downPayment: "",
    contractCheck: "",
  },
  active: null,
  missing: false,
};

const FILLED_LANE: LaneState = {
  values: {
    title: DEMO_VALUES.title,
    company: DEMO_VALUES.company,
    workType: DEMO_VALUES.workType,
    schedule: DEMO_VALUES.schedule,
    downPayment: DEMO_VALUES.downPayment,
    contractCheck: DEMO_VALUES.contractCheck,
  },
  active: null,
  missing: true,
};

type ComparisonStageProps = {
  left: LaneState;
  right: LaneState;
  cursor: PointerCursorState;
  lastKey: string | null;
  pdfLanded: boolean;
  scanning: boolean;
  registerField?: (id: FormFieldId, node: HTMLElement | null) => void;
  leftRootRef?: Ref<HTMLDivElement>;
};

function ComparisonStage({
  left,
  right,
  cursor,
  lastKey,
  pdfLanded,
  scanning,
  registerField,
  leftRootRef,
}: ComparisonStageProps) {
  return (
    <div className="comparison-sticky">
      <div className="comparison-grid">
        <article className="lane">
          <h2 className="lane-title">Manual</h2>
          <div className="lane-stage" ref={leftRootRef}>
            <ApprovalForm
              values={left.values}
              activeField={left.active}
              showCaret
              revealMissingItems={left.missing}
              tone="manual"
              complete={isFormComplete(left.values)}
              registerField={registerField}
            />
            <PointerCursor cursor={cursor} />
            {cursor.visible && lastKey ? (
              <span
                className="keycap"
                aria-hidden="true"
                style={{
                  transform: `translate(${cursor.x + 18}px, ${cursor.y - 34}px)`,
                }}
              >
                {lastKey === " " ? "spc" : lastKey}
              </span>
            ) : null}
          </div>
        </article>

        <article className="lane">
          <h2 className="lane-title">From the PDF</h2>
          <div className="lane-stage">
            <PdfChip landed={pdfLanded} fileName={SAMPLE_PDF_NAME} />
            <ApprovalForm
              values={right.values}
              activeField={right.active}
              showCaret={false}
              revealMissingItems={right.missing}
              tone="auto"
              complete={isFormComplete(right.values)}
            />
            {scanning ? (
              <motion.div
                className="scan-line"
                aria-hidden="true"
                initial={{ top: "8%" }}
                animate={{ top: "92%" }}
                transition={{ duration: 0.85, ease: "linear" }}
              />
            ) : null}
          </div>
        </article>
      </div>
    </div>
  );
}

export function Comparison() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const leftRootRef = useRef<HTMLDivElement>(null);
  const fieldNodes = useRef<Partial<Record<FormFieldId, HTMLElement | null>>>(
    {},
  );
  const inView = useInView(sectionRef, { amount: 0.35 });

  const [left, setLeft] = useState<LaneState>(EMPTY_LANE);
  const [right, setRight] = useState<LaneState>(EMPTY_LANE);
  const [cursor, setCursor] = useState<PointerCursorState>(HIDDEN_CURSOR);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [pdfLanded, setPdfLanded] = useState(false);
  const [scanning, setScanning] = useState(false);

  const fieldPoint = (id: FormFieldId): { x: number; y: number } => {
    const field = fieldNodes.current[id];
    const root = leftRootRef.current;
    if (!field || !root) {
      return { x: 40, y: 80 };
    }
    const fieldBox = field.getBoundingClientRect();
    const rootBox = root.getBoundingClientRect();
    return {
      x: fieldBox.left - rootBox.left + 16,
      y: fieldBox.top - rootBox.top + fieldBox.height / 2 - 4,
    };
  };

  useEffect(() => {
    if (reduceMotion || !inView) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const clear = () => {
      setLeft(EMPTY_LANE);
      setRight(EMPTY_LANE);
      setCursor(HIDDEN_CURSOR);
      setLastKey(null);
      setPdfLanded(false);
      setScanning(false);
    };

    const playRight = async () => {
      await wait(60, signal);
      setPdfLanded(true);
      await wait(480, signal);
      setScanning(true);
      let values = emptyValues();
      for (const id of FIELD_IDS) {
        await wait(120, signal);
        values = { ...values, [id]: DEMO_VALUES[id] };
        setRight({
          values,
          active: id,
          missing: id === "contractCheck",
        });
      }
      setRight({
        values,
        active: null,
        missing: true,
      });
      await wait(280, signal);
      setScanning(false);
    };

    const playLeft = async () => {
      await wait(180, signal);
      let values = emptyValues();
      for (const id of FIELD_IDS) {
        const point = fieldPoint(id);
        setLastKey(null);
        setCursor({
          visible: true,
          pressed: false,
          x: point.x,
          y: point.y,
        });
        await wait(400, signal);
        setCursor({
          visible: true,
          pressed: true,
          x: point.x,
          y: point.y,
        });
        setLeft({ values, active: id, missing: false });
        await wait(90, signal);
        setCursor({
          visible: true,
          pressed: false,
          x: point.x,
          y: point.y,
        });
        await wait(130, signal);

        const full = DEMO_VALUES[id];
        for (let index = 1; index <= full.length; index += 1) {
          const character = full[index - 1] ?? "";
          values = { ...values, [id]: full.slice(0, index) };
          setLastKey(character);
          setLeft({
            values,
            active: id,
            missing: false,
          });
          setCursor({
            visible: true,
            pressed: false,
            x: point.x + index * 6.6,
            y: point.y,
          });
          await wait(character === " " ? 125 : 68, signal);
        }

        if (id === "contractCheck") {
          await wait(140, signal);
          setLeft({ values, active: id, missing: true });
        }
        setLastKey(null);
        await wait(200, signal);
      }
      setLeft({ values, active: null, missing: true });
    };

    const loop = async () => {
      while (!signal.aborted) {
        await wait(20, signal);
        clear();
        await wait(280, signal);
        await Promise.all([playLeft(), playRight()]);
        await wait(1700, signal);
      }
    };

    loop().catch((error: unknown) => {
      if (!isAbortError(error)) {
        throw error;
      }
    });

    return () => {
      controller.abort();
    };
  }, [inView, reduceMotion]);

  const registerField = (id: FormFieldId, node: HTMLElement | null) => {
    fieldNodes.current[id] = node;
  };

  return (
    <section
      className="comparison-well"
      id="comparison"
      ref={sectionRef}
      aria-label="Manual filling compared with filling from a PDF"
    >
      {reduceMotion ? (
        <ComparisonStage
          left={FILLED_LANE}
          right={FILLED_LANE}
          cursor={HIDDEN_CURSOR}
          lastKey={null}
          pdfLanded
          scanning={false}
        />
      ) : (
        <ComparisonStage
          left={left}
          right={right}
          cursor={cursor}
          lastKey={lastKey}
          pdfLanded={pdfLanded}
          scanning={scanning}
          registerField={registerField}
          leftRootRef={leftRootRef}
        />
      )}
    </section>
  );
}
