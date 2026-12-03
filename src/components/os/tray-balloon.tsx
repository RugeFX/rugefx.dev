import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import PixelIcon from "@/components/os/pixel-icon";

export interface TrayMessage {
  id: number;
  text: string;
}

// The tail points down and right, at the clock in the tray.
const tail = [
  "kwwwwwk",
  ".kwwwwk",
  "..kwwwk",
  "...kwwk",
  "....kwk",
  ".....kk",
  "......k",
];

/**
 * A notification balloon from the system tray. One balloon stays up and its
 * text swaps in place, so quick repeats never stack or jump.
 */
export default function TrayBalloon({
  message,
}: {
  message: TrayMessage | null;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-11 z-[70] flex justify-center lg:inset-x-auto lg:top-auto lg:right-3 lg:bottom-11"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            key="balloon"
            className="max-w-[22rem] origin-top lg:origin-bottom-right"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
          >
            <motion.div
              layout={!reduced}
              transition={{ type: "spring", stiffness: 520, damping: 34 }}
              className="pixel-box bg-balloon text-ink flex items-start gap-2.5 px-3 py-2"
            >
              <PixelIcon name="info" className="mt-0.5 size-5 shrink-0" />
              <motion.div
                key={message.id}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { y: -4, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <p className="font-pixel text-[15px] leading-tight font-bold">
                  RugeOS
                </p>
                <p className="text-sm leading-snug">{message.text}</p>
              </motion.div>
            </motion.div>
            <svg
              viewBox="0 0 7 7"
              shapeRendering="crispEdges"
              aria-hidden="true"
              className="mr-7 ml-auto hidden size-[21px] lg:block"
            >
              {tail.flatMap((row, y) =>
                [...row].map((key, x) =>
                  key === "." ? null : (
                    <rect
                      key={`${x}-${y}`}
                      x={x}
                      y={y}
                      width="1"
                      height="1"
                      style={{
                        fill:
                          key === "k"
                            ? "var(--color-bubble-line)"
                            : "var(--color-balloon)",
                      }}
                    />
                  ),
                ),
              )}
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
