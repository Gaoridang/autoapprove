import { DEMO_VALUES, FIELD_IDS, type FormFieldId } from "./demo.ts";

export const WALL = {
  lookMove: 440,
  lookRead: 580,
  clickMove: 400,
  clickPress: 90,
  clickAfter: 130,
  char: 74,
  space: 128,
  backspace: 200,
  missing: 240,
} as const;

export type ManualStep =
  | { kind: "look"; field: FormFieldId }
  | { kind: "click"; field: FormFieldId }
  | { kind: "chars"; field: FormFieldId; text: string }
  | { kind: "backspace"; field: FormFieldId; count: number }
  | { kind: "hold"; ms: number }
  | { kind: "missing" };

export const MANUAL_STEPS: ManualStep[] = [
  { kind: "look", field: "title" },
  { kind: "click", field: "title" },
  { kind: "chars", field: "title", text: DEMO_VALUES.title },

  { kind: "look", field: "company" },
  { kind: "click", field: "company" },
  { kind: "chars", field: "company", text: "Meridan" },
  { kind: "hold", ms: 1400 },
  { kind: "look", field: "company" },
  { kind: "click", field: "company" },
  { kind: "backspace", field: "company", count: 2 },
  { kind: "hold", ms: 360 },
  { kind: "chars", field: "company", text: "ian Concrete" },

  { kind: "look", field: "workType" },
  { kind: "click", field: "workType" },
  { kind: "chars", field: "workType", text: DEMO_VALUES.workType },

  { kind: "look", field: "schedule" },
  { kind: "click", field: "schedule" },
  { kind: "chars", field: "schedule", text: DEMO_VALUES.schedule },

  { kind: "look", field: "downPayment" },
  { kind: "click", field: "downPayment" },
  { kind: "chars", field: "downPayment", text: "$64,200" },
  { kind: "hold", ms: 1500 },
  { kind: "look", field: "downPayment" },
  { kind: "click", field: "downPayment" },
  { kind: "backspace", field: "downPayment", count: 6 },
  { kind: "hold", ms: 380 },
  { kind: "chars", field: "downPayment", text: "62,400" },

  { kind: "look", field: "contractCheck" },
  { kind: "click", field: "contractCheck" },
  { kind: "chars", field: "contractCheck", text: DEMO_VALUES.contractCheck },
  { kind: "missing" },
];

export function wallForStep(step: ManualStep): number {
  switch (step.kind) {
    case "look":
      return WALL.lookMove + WALL.lookRead;
    case "click":
      return WALL.clickMove + WALL.clickPress + WALL.clickAfter;
    case "chars":
      return charWall(step.text);
    case "backspace":
      return step.count * WALL.backspace;
    case "hold":
      return step.ms;
    case "missing":
      return WALL.missing;
    default: {
      const _exhaustive: never = step;
      return _exhaustive;
    }
  }
}

export function manualWallTotal(): number {
  return MANUAL_STEPS.reduce((sum, step) => sum + wallForStep(step), 0);
}

export function charWall(text: string): number {
  let total = 0;
  for (const character of text) {
    total += character === " " ? WALL.space : WALL.char;
  }
  return total;
}

export const AUTO_WALL = {
  start: 60,
  land: 500,
  field: 120,
  settle: 280,
} as const;

export function autoWallTotal(): number {
  return (
    AUTO_WALL.start +
    AUTO_WALL.land +
    FIELD_IDS.length * AUTO_WALL.field +
    AUTO_WALL.settle
  );
}
