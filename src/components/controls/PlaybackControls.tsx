"use client";
import { motion } from "framer-motion";
import { useSimulationStore, SimulationSpeed } from "@/store/simulationStore";

const SPEEDS: SimulationSpeed[] = [0.5, 1, 1.5, 2, 3];

interface PlaybackControlsProps {
  onStep?: () => void;
}

export function PlaybackControls({ onStep }: PlaybackControlsProps) {
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const speed = useSimulationStore((s) => s.speed);
  const step = useSimulationStore((s) => s.step);
  const maxSteps = useSimulationStore((s) => s.maxSteps);
  const play = useSimulationStore((s) => s.play);
  const pause = useSimulationStore((s) => s.pause);
  const reset = useSimulationStore((s) => s.reset);
  const nextStep = useSimulationStore((s) => s.nextStep);
  const setSpeed = useSimulationStore((s) => s.setSpeed);

  const progress = maxSteps > 0 ? (step / maxSteps) * 100 : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Step {step}/{maxSteps}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-panel-border rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #3B82F6, #A855F7, #EAB308)",
            }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex items-center gap-2">
        {/* Reset */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={reset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          style={{ background: "#1E1E2E", color: "#9CA3AF" }}
        >
          ⏮ Reset
        </motion.button>

        {/* Step back - disabled for now */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { pause(); onStep?.(); nextStep(); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          style={{ background: "#1E1E2E", color: "#9CA3AF" }}
          disabled={step >= maxSteps}
        >
          ⏭ Step
        </motion.button>

        {/* Play/Pause */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isPlaying ? pause : play}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold flex-1 justify-center"
          style={{
            background: isPlaying
              ? "linear-gradient(135deg, #F97316, #EF4444)"
              : "linear-gradient(135deg, #3B82F6, #A855F7)",
            color: "white",
          }}
        >
          <motion.span
            key={isPlaying ? "pause" : "play"}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            {isPlaying ? "⏸" : "▶"}
          </motion.span>
          {isPlaying ? "Pause" : "Play"}
        </motion.button>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 w-12">Speed:</span>
        <div className="flex gap-1 flex-1">
          {SPEEDS.map((s) => (
            <motion.button
              key={s}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSpeed(s)}
              className="flex-1 py-1 rounded text-xs font-medium transition-all"
              style={{
                background: speed === s ? "#A855F7" : "#1E1E2E",
                color: speed === s ? "white" : "#6B7280",
              }}
            >
              {s}x
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
