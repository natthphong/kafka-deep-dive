"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useSimulationStore } from "@/store/simulationStore";

export function EventLog() {
  const events = useSimulationStore((s) => s.eventLog);
  const clearEvents = useSimulationStore((s) => s.clearEvents);

  const typeStyles = {
    info: { color: "#60A5FA", bg: "#3B82F610", icon: "ℹ️" },
    success: { color: "#4ADE80", bg: "#22C55E10", icon: "✅" },
    warning: { color: "#FCD34D", bg: "#F59E0B10", icon: "⚠️" },
    error: { color: "#F87171", bg: "#EF444410", icon: "🔴" },
    rebalance: { color: "#FB923C", bg: "#F9731610", icon: "🔄" },
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Event Log</span>
        {events.length > 0 && (
          <button
            onClick={clearEvents}
            className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        <AnimatePresence initial={false}>
          {events.length === 0 ? (
            <div className="text-xs text-gray-600 italic text-center py-4">
              Events will appear here...
            </div>
          ) : (
            events.map((evt) => {
              const style = typeStyles[evt.type];
              const time = new Date(evt.timestamp).toLocaleTimeString("en-US", {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-lg p-2 border text-xs"
                  style={{ background: style.bg, borderColor: `${style.color}30` }}
                >
                  <div className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 mt-0.5">{style.icon}</span>
                    <div className="flex-1 min-w-0">
                      <span style={{ color: style.color }}>{evt.message}</span>
                      {evt.component && (
                        <span className="text-gray-600 ml-1">[{evt.component}]</span>
                      )}
                    </div>
                    <span className="text-gray-600 flex-shrink-0 font-mono">{time}</span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
