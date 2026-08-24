import { motion } from "motion/react";

export type PointerCursorState = {
  visible: boolean;
  pressed: boolean;
  x: number;
  y: number;
};

type PointerCursorProps = {
  cursor: PointerCursorState;
};

export function PointerCursor({ cursor }: PointerCursorProps) {
  return (
    <motion.div
      className="pointer-cursor"
      aria-hidden="true"
      initial={false}
      animate={{
        x: cursor.x,
        y: cursor.y,
        opacity: cursor.visible ? 1 : 0,
        scale: cursor.pressed ? 0.82 : 1,
      }}
      transition={{
        x: { type: "spring", stiffness: 320, damping: 30 },
        y: { type: "spring", stiffness: 320, damping: 30 },
        scale: { duration: 0.08 },
        opacity: { duration: 0.16 },
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M4.6 3.2 19.2 14.1l-6.2.9 3.2 6.4-2.7 1.3-3.2-6.3-5.2 3.6L4.6 3.2Z"
          fill="#fffaf1"
          stroke="#1b1712"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}
