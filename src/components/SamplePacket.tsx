import {
  DEMO_VALUES,
  FIELD_IDS,
  FIELD_LABELS,
  MISSING_CONTRACT_ITEMS,
  SAMPLE_PDF_NAME,
  type FormFieldId,
} from "../demo.ts";

type SamplePacketProps = {
  readingField: FormFieldId | null;
  registerField?: (id: FormFieldId, node: HTMLElement | null) => void;
};

export function SamplePacket({ readingField, registerField }: SamplePacketProps) {
  return (
    <div className="sample-packet" aria-hidden="true">
      <div className="sample-packet-bar">
        <span>PDF</span>
        <span className="sample-packet-file">{SAMPLE_PDF_NAME}</span>
        <span>1 / 1</span>
      </div>
      <div className="sample-packet-page">
        <p className="sample-packet-title">Construction start packet</p>
        <p className="sample-packet-sub">Sample file for AutoApprove</p>
        <dl className="sample-packet-fields">
          {FIELD_IDS.map((id) => {
            const isReading = readingField === id;
            const blockClass = isReading
              ? "sample-packet-block is-reading"
              : "sample-packet-block";

            return (
              <div
                key={id}
                className={blockClass}
                ref={(node) => registerField?.(id, node)}
              >
                <dt>{FIELD_LABELS[id]}</dt>
                <dd>
                  {id === "contractCheck" ? (
                    <ul>
                      <li>Required items to flag if missing</li>
                      {MISSING_CONTRACT_ITEMS.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                      <li>Pay application schedule, present</li>
                    </ul>
                  ) : (
                    DEMO_VALUES[id]
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
