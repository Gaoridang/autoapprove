import {
  FIELD_IDS,
  FIELD_LABELS,
  MISSING_CONTRACT_ITEMS,
  type FormFieldId,
  type FormValues,
} from "../demo.ts";

type ApprovalFormProps = {
  values: FormValues;
  activeField: FormFieldId | null;
  showCaret: boolean;
  revealMissingItems: boolean;
  tone: "manual" | "auto";
  complete: boolean;
  registerField?: (id: FormFieldId, node: HTMLElement | null) => void;
};

export function ApprovalForm({
  values,
  activeField,
  showCaret,
  revealMissingItems,
  tone,
  complete,
  registerField,
}: ApprovalFormProps) {
  return (
    <div
      className={complete ? "approval-form is-complete" : "approval-form"}
      data-tone={tone}
    >
      <p className="approval-form-kicker">Start work approval</p>
      <ol className="approval-fields">
        {FIELD_IDS.map((id) => {
          const isActive = activeField === id;
          const isContract = id === "contractCheck";
          const boxClass = [
            "field-box",
            isContract ? "is-contract" : "",
            isActive ? "is-active" : "",
            values[id] ? "has-value" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <li key={id} className="approval-field">
              <span className="field-label">{FIELD_LABELS[id]}</span>
              <div
                className={boxClass}
                ref={(node) => registerField?.(id, node)}
              >
                <span className="field-value">
                  {values[id]}
                  {showCaret && isActive ? <span className="caret" /> : null}
                </span>
                {isContract ? (
                  <ul
                    className={
                      revealMissingItems
                        ? "missing-items is-visible"
                        : "missing-items"
                    }
                  >
                    {MISSING_CONTRACT_ITEMS.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
