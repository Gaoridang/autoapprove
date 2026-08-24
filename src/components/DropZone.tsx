import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { isPdfFile } from "../pdf.ts";

type DropZoneProps = {
  onFile: (file: File) => void;
  onSample: () => void;
  fileName: string | null;
};

export function DropZone({ onFile, onSample, fileName }: DropZoneProps) {
  const [over, setOver] = useState(false);
  const [reject, setReject] = useState(false);
  const depth = useRef(0);
  const inputId = "start-packet-pdf";

  const takeFile = (file: File | null | undefined) => {
    if (!file) {
      return;
    }
    if (!isPdfFile(file)) {
      setReject(true);
      return;
    }
    setReject(false);
    onFile(file);
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depth.current += 1;
    setOver(true);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depth.current -= 1;
    if (depth.current <= 0) {
      depth.current = 0;
      setOver(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depth.current = 0;
    setOver(false);
    takeFile(event.dataTransfer.files.item(0));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    takeFile(event.target.files?.item(0));
    event.target.value = "";
  };

  return (
    <div
      className={over ? "drop-zone is-over" : "drop-zone"}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        id={inputId}
        className="visually-hidden"
        type="file"
        accept="application/pdf,.pdf"
        onChange={onChange}
      />
      <label className="drop-zone-label" htmlFor={inputId}>
        {fileName ? `Dropped ${fileName}` : "Drop a start-packet PDF"}
      </label>
      <button className="btn" type="button" onClick={onSample}>
        Try a sample PDF
      </button>
      {reject ? <p className="drop-zone-note">Use a PDF.</p> : null}
    </div>
  );
}
