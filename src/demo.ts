export const FIELD_IDS = [
  "title",
  "company",
  "workType",
  "schedule",
  "downPayment",
  "contractCheck",
] as const;

export type FormFieldId = (typeof FIELD_IDS)[number];

export type FormValues = Record<FormFieldId, string>;

export const FIELD_LABELS = {
  title: "Title",
  company: "Company name",
  workType: "Type of construction",
  schedule: "Construction schedule",
  downPayment: "Down payment",
  contractCheck: "Contract check",
} as const satisfies Record<FormFieldId, string>;

export const DEMO_VALUES = {
  title: "Steel canopy, Bay 3",
  company: "Meridian Concrete",
  workType: "Structural steel",
  schedule: "Oct 6 to Jan 22",
  downPayment: "$62,400",
  contractCheck: "2 items missing",
} as const satisfies Record<FormFieldId, string>;

export const MISSING_CONTRACT_ITEMS = [
  "Lien waiver",
  "Insurance certificate",
] as const;

export const SAMPLE_PDF_PATH = "/sample-start-packet.pdf";
export const SAMPLE_PDF_NAME = "sample-start-packet.pdf";

export function emptyValues(): FormValues {
  return {
    title: "",
    company: "",
    workType: "",
    schedule: "",
    downPayment: "",
    contractCheck: "",
  };
}

export function filledValues(): FormValues {
  return {
    title: DEMO_VALUES.title,
    company: DEMO_VALUES.company,
    workType: DEMO_VALUES.workType,
    schedule: DEMO_VALUES.schedule,
    downPayment: DEMO_VALUES.downPayment,
    contractCheck: DEMO_VALUES.contractCheck,
  };
}

export function isFormComplete(values: FormValues): boolean {
  return FIELD_IDS.every((id) => values[id] === DEMO_VALUES[id]);
}
