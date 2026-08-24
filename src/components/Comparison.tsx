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
import { pointInRoot } from "../layout.ts";
import {
  AUTO_WALL,
  MANUAL_STEPS,
  WALL,
  autoWallTotal,
  manualWallTotal,
  type ManualStep,
} from "../manualScript.ts";
import {
  AUTO_DURATION_MS,
  MANUAL_DURATION_MS,
  formatClock,
} from "../timing.ts";
import { isAbortError, wait } from "../wait.ts";
import { ApprovalForm } from "./ApprovalForm.tsx";
import { PerformanceCard } from "./PerformanceCard.tsx";
import { PdfChip } from "./PdfChip.tsx";
import { PointerCursor, type PointerCursorState } from "./PointerCursor.tsx";
import { SamplePacket } from "./SamplePacket.tsx";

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

const MANUAL_WALL_MS = manualWallTotal();
const AUTO_WALL_MS = autoWallTotal();

type ComparisonStageProps = {
  left: LaneState;
  right: LaneState;
  cursor: PointerCursorState;
  lastKey: string | null;
  readingField: FormFieldId | null;
  pdfLanded: boolean;
  scanning: boolean;
  manualMs: number;
  autoMs: number;
  cardManualMs: number;
  cardAutoMs: number;
  registerFormField?: (id: FormFieldId, node: HTMLElement | null) => void;
  registerPacketField?: (id: FormFieldId, node: HTMLElement | null) => void;
  leftRootRef?: Ref<HTMLDivElement>;
};

function LaneClock({ label, ms }: { label: string; ms: number }) {
  return (
    <p className="elapsed">
      <span className="elapsed-label">Elapsed</span>
      <span className="elapsed-time">{formatClock(ms)}</span>
      <span className="visually-hidden">
        {label} {formatClock(ms)}
      </span>
    </p>
  );
}

function ComparisonStage({
  left,
  right,
  cursor,
  lastKey,
  readingField,
  pdfLanded,
  scanning,
  manualMs,
  autoMs,
  cardManualMs,
  cardAutoMs,
  registerFormField,
  registerPacketField,
  leftRootRef,
}: ComparisonStageProps) {
  return (
    <div className="comparison-sticky">
      <div className="comparison-grid">
        <article className="lane">
          <div className="lane-head">
            <h2 className="lane-title">Manual</h2>
            <LaneClock label="Manual elapsed" ms={manualMs} />
          </div>
          <div className="lane-stage" ref={leftRootRef}>
            <div className="lane-desk">
              <SamplePacket
                readingField={readingField}
                registerField={registerPacketField}
              />
              <ApprovalForm
                values={left.values}
                activeField={left.active}
                showCaret
                revealMissingItems={left.missing}
                tone="manual"
                complete={isFormComplete(left.values)}
                registerField={registerFormField}
              />
            </div>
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
          <div className="lane-head">
            <h2 className="lane-title">From the PDF</h2>
            <LaneClock label="Auto elapsed" ms={autoMs} />
          </div>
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
          <PerformanceCard manualMs={cardManualMs} autoMs={cardAutoMs} />
    </div>
  );
}

export function Comparison() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const leftRootRef = useRef<HTMLDivElement>(null);
  const formNodes = useRef<Partial<Record<FormFieldId, HTMLElement | null>>>(
    {},
  );
  const packetNodes = useRef<Partial<Record<FormFieldId, HTMLElement | null>>>(
    {},
  );
  const inView = useInView(sectionRef, { amount: 0.28 });

  const [left, setLeft] = useState<LaneState>(EMPTY_LANE);
  const [right, setRight] = useState<LaneState>(EMPTY_LANE);
  const [cursor, setCursor] = useState<PointerCursorState>(HIDDEN_CURSOR);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [readingField, setReadingField] = useState<FormFieldId | null>(null);
  const [pdfLanded, setPdfLanded] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [manualMs, setManualMs] = useState(0);
  const [autoMs, setAutoMs] = useState(0);
  const [cardManualMs, setCardManualMs] = useState(0);
  const [cardAutoMs, setCardAutoMs] = useState(0);
  const cardLatchedRef = useRef(false);

  useEffect(() => {
    if (reduceMotion || !inView) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const formPoint = (id: FormFieldId) =>
      pointInRoot(leftRootRef.current, formNodes.current[id] ?? null);
    const packetPoint = (id: FormFieldId) =>
      pointInRoot(leftRootRef.current, packetNodes.current[id] ?? null);

    const clear = () => {
      setLeft(EMPTY_LANE);
      setRight(EMPTY_LANE);
      setCursor(HIDDEN_CURSOR);
      setLastKey(null);
      setReadingField(null);
      setPdfLanded(false);
      setScanning(false);
      setManualMs(0);
      setAutoMs(0);
    };

    let manualWall = 0;
    let autoWall = 0;

    const manualWait = async (ms: number) => {
      await wait(ms, signal);
      manualWall += ms;
      const next = Math.round((manualWall / MANUAL_WALL_MS) * MANUAL_DURATION_MS);
      setManualMs(next);
      if (!cardLatchedRef.current) {
        setCardManualMs(next);
      }
    };

    const autoWait = async (ms: number) => {
      await wait(ms, signal);
      autoWall += ms;
      const next = Math.round((autoWall / AUTO_WALL_MS) * AUTO_DURATION_MS);
      setAutoMs(next);
      if (!cardLatchedRef.current) {
        setCardAutoMs(next);
      }
    };

    const playRight = async () => {
      autoWall = 0;
      await autoWait(AUTO_WALL.start);
      setPdfLanded(true);
      await autoWait(AUTO_WALL.land);
      setScanning(true);
      let values = emptyValues();
      for (const id of FIELD_IDS) {
        await autoWait(AUTO_WALL.field);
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
      await autoWait(AUTO_WALL.settle);
      setScanning(false);
      setAutoMs(AUTO_DURATION_MS);
    };

    const moveCursor = async (point: { x: number; y: number }, ms: number) => {
      setCursor({
        visible: true,
        pressed: false,
        x: point.x,
        y: point.y,
      });
      await manualWait(ms);
    };

    const clickAt = async (point: { x: number; y: number }) => {
      await moveCursor(point, WALL.clickMove);
      setCursor({
        visible: true,
        pressed: true,
        x: point.x,
        y: point.y,
      });
      await manualWait(WALL.clickPress);
      setCursor({
        visible: true,
        pressed: false,
        x: point.x,
        y: point.y,
      });
      await manualWait(WALL.clickAfter);
    };

    const playStep = async (
      step: ManualStep,
      values: FormValues,
    ): Promise<FormValues> => {
      switch (step.kind) {
        case "look": {
          setLastKey(null);
          setReadingField(step.field);
          await moveCursor(packetPoint(step.field), WALL.lookMove);
          await manualWait(WALL.lookRead);
          return values;
        }
        case "click": {
          const point = formPoint(step.field);
          await clickAt(point);
          setLeft({ values, active: step.field, missing: false });
          return values;
        }
        case "chars": {
          let next = values;
          const field = step.field;
          for (const character of step.text) {
            const typed = `${next[field]}${character}`;
            next = { ...next, [field]: typed };
            setLastKey(character === " " ? "spc" : character);
            setLeft({ values: next, active: field, missing: false });
            const point = formPoint(field);
            setCursor({
              visible: true,
              pressed: false,
              x: point.x + typed.length * 6.1,
              y: point.y,
            });
            await manualWait(character === " " ? WALL.space : WALL.char);
          }
          return next;
        }
        case "backspace": {
          let next = values;
          const field = step.field;
          for (let index = 0; index < step.count; index += 1) {
            const typed = next[field].slice(0, -1);
            next = { ...next, [field]: typed };
            setLastKey("bksp");
            setLeft({ values: next, active: field, missing: false });
            const point = formPoint(field);
            setCursor({
              visible: true,
              pressed: false,
              x: point.x + typed.length * 6.1,
              y: point.y,
            });
            await manualWait(WALL.backspace);
          }
          return next;
        }
        case "hold": {
          setLastKey(null);
          await manualWait(step.ms);
          return values;
        }
        case "missing": {
          setLastKey(null);
          setLeft({ values, active: "contractCheck", missing: true });
          await manualWait(WALL.missing);
          return values;
        }
        default: {
          const _exhaustive: never = step;
          return _exhaustive;
        }
      }
    };

    const playLeft = async () => {
      manualWall = 0;
      let values = emptyValues();
      for (const step of MANUAL_STEPS) {
        values = await playStep(step, values);
      }
      setLeft({ values, active: null, missing: true });
      setLastKey(null);
      setReadingField(null);
      setManualMs(MANUAL_DURATION_MS);
    };

    const loop = async () => {
      await wait(16, signal);
      cardLatchedRef.current = false;
      setCardManualMs(0);
      setCardAutoMs(0);
      while (!signal.aborted) {
        await wait(20, signal);
        clear();
        manualWall = 0;
        autoWall = 0;
        await wait(280, signal);
        await Promise.all([playLeft(), playRight()]);
        setManualMs(MANUAL_DURATION_MS);
        setAutoMs(AUTO_DURATION_MS);
        setCardManualMs(MANUAL_DURATION_MS);
        setCardAutoMs(AUTO_DURATION_MS);
        cardLatchedRef.current = true;
        await wait(4000, signal);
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
          readingField={null}
          pdfLanded
          scanning={false}
          manualMs={MANUAL_DURATION_MS}
          autoMs={AUTO_DURATION_MS}
          cardManualMs={MANUAL_DURATION_MS}
          cardAutoMs={AUTO_DURATION_MS}
        />
      ) : (
        <ComparisonStage
          left={left}
          right={right}
          cursor={cursor}
          lastKey={lastKey}
          readingField={readingField}
          pdfLanded={pdfLanded}
          scanning={scanning}
          manualMs={manualMs}
          autoMs={autoMs}
          cardManualMs={cardManualMs}
          cardAutoMs={cardAutoMs}
          registerFormField={(id, node) => {
            formNodes.current[id] = node;
          }}
          registerPacketField={(id, node) => {
            packetNodes.current[id] = node;
          }}
          leftRootRef={leftRootRef}
        />
      )}
    </section>
  );
}
