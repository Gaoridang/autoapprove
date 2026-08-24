import { motion } from "motion/react";

type PdfChipProps = {
  landed: boolean;
  fileName: string;
};

export function PdfChip({ landed, fileName }: PdfChipProps) {
  return (
    <motion.div
      className="pdf-chip"
      aria-hidden="true"
      initial={false}
      animate={
        landed
          ? { y: 0, rotate: -4, opacity: 1, scale: 1 }
          : { y: -110, rotate: -14, opacity: 0, scale: 0.9 }
      }
      transition={{ type: "spring", stiffness: 240, damping: 18 }}
    >
      <span className="pdf-chip-badge">PDF</span>
      <span className="pdf-chip-rules">
        <span />
        <span />
        <span />
      </span>
      <span className="pdf-chip-name">{fileName}</span>
    </motion.div>
  );
}
