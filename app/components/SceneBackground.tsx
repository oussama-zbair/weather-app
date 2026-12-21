"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Scene } from "../lib/scene";

function Effect({ type }: { type: Scene["effect"] }) {
  if (type === "rain") {
    return (
      <>
        {Array.from({ length: 60 }, (_, i) => (
          <span
            key={i}
            className="fx-rain"
            style={{
              left: `${(i * 37) % 100}%`,
              animationDuration: `${0.7 + (i % 5) * 0.15}s`,
              animationDelay: `-${(i % 7) * 0.3}s`,
              opacity: 0.35 + (i % 4) * 0.12,
            }}
          />
        ))}
      </>
    );
  }
  if (type === "snow") {
    return (
      <>
        {Array.from({ length: 50 }, (_, i) => (
          <span
            key={i}
            className="fx-snow"
            style={{
              left: `${(i * 41) % 100}%`,
              width: 3 + (i % 4),
              height: 3 + (i % 4),
              animationDuration: `${6 + (i % 6)}s`,
              animationDelay: `-${(i % 9) * 1.1}s`,
              opacity: 0.5 + (i % 3) * 0.2,
            }}
          />
        ))}
      </>
    );
  }
  if (type === "stars") {
    return (
      <>
        {Array.from({ length: 70 }, (_, i) => (
          <span
            key={i}
            className="fx-star"
            style={{
              left: `${(i * 29) % 100}%`,
              top: `${(i * 53) % 75}%`,
              animationDuration: `${2 + (i % 5)}s`,
              animationDelay: `-${(i % 6) * 0.7}s`,
            }}
          />
        ))}
      </>
    );
  }
  if (type === "sun") return <span className="fx-sun" />;
  return null;
}

export default function SceneBackground({ scene }: { scene: Scene }) {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-slate-900">
      <AnimatePresence>
        <motion.div
          key={scene.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className={`absolute inset-0 bg-gradient-to-br ${scene.gradient}`}
        >
          <Effect type={scene.effect} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
