"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";

type DeliveryMode = "at-most-once" | "at-least-once" | "exactly-once";

const OFFSET_SCENARIOS = [
  {
    id: "normal",
    label: "Normal Commit",
    icon: "✅",
    description: "Consumer reads and commits offset successfully.",
    steps: [
      { label: "Consumer reads offset 5", color: "#22C55E", position: 5 },
      { label: "Processes message", color: "#3B82F6", position: 5 },
      { label: "Commits offset 6", color: "#22C55E", position: 6 },
    ],
  },
  {
    id: "crash-before-commit",
    label: "Crash Before Commit",
    icon: "⚠️",
    description: "Consumer reads offset 5, processes it, but crashes before committing. Next start re-reads offset 5.",
    steps: [
      { label: "Consumer reads offset 5", color: "#22C55E", position: 5 },
      { label: "Processes message", color: "#3B82F6", position: 5 },
      { label: "💥 CRASH (no commit)", color: "#EF4444", position: 5 },
      { label: "Restarts from offset 5 (duplicate!)", color: "#F97316", position: 5 },
    ],
  },
  {
    id: "crash-after-commit",
    label: "Crash After Commit",
    icon: "🔵",
    description: "Consumer reads offset 5, commits, then crashes. Next start reads offset 6.",
    steps: [
      { label: "Reads offset 5", color: "#22C55E", position: 5 },
      { label: "Commits offset 6", color: "#22C55E", position: 6 },
      { label: "💥 CRASH (committed)", color: "#EF4444", position: 6 },
      { label: "Restarts from offset 6 ✓", color: "#22C55E", position: 6 },
    ],
  },
];

const DELIVERY_INFO: Record<DeliveryMode, { title: string; color: string; icon: string; config: string; description: string }> = {
  "at-most-once": {
    title: "At-Most-Once",
    color: "#F97316",
    icon: "1️⃣",
    config: "enable.auto.commit=true, auto.commit.interval.ms=5000",
    description: "Commit before processing. If consumer crashes after commit but before processing, message is LOST. Best for metrics, logs where loss is acceptable.",
  },
  "at-least-once": {
    title: "At-Least-Once",
    color: "#3B82F6",
    icon: "🔄",
    config: "enable.auto.commit=false, commit after processing",
    description: "Commit after processing. If crash before commit, message re-processed. DUPLICATES possible. Must make processing idempotent.",
  },
  "exactly-once": {
    title: "Exactly-Once",
    color: "#22C55E",
    icon: "✅",
    config: "isolation.level=read_committed, enable.idempotence=true, transactional.id=...",
    description: "Idempotent producer + transactions. No loss, no duplicates. Higher latency. Requires Kafka 0.11+ and both sides (producer+consumer) to participate.",
  },
};

export default function OffsetPage() {
  const [activeScenario, setActiveScenario] = useState("normal");
  const [activeDelivery, setActiveDelivery] = useState<DeliveryMode>("at-least-once");
  const [consumerOffset, setConsumerOffset] = useState(3);
  const [committedOffset, setCommittedOffset] = useState(3);

  const messages = [
    { offset: 0, value: "payment-created", key: "u-1" },
    { offset: 1, value: "payment-paid", key: "u-2" },
    { offset: 2, value: "payment-failed", key: "u-3" },
    { offset: 3, value: "payment-refunded", key: "u-1" },
    { offset: 4, value: "payment-created", key: "u-4" },
    { offset: 5, value: "payment-paid", key: "u-4" },
    { offset: 6, value: "payment-settled", key: "u-2" },
    { offset: 7, value: "payment-created", key: "u-5" },
  ];

  const scenario = OFFSET_SCENARIOS.find((s) => s.id === activeScenario)!;
  const delivery = DELIVERY_INFO[activeDelivery];
  const lag = Math.max(0, messages.length - 1 - committedOffset);

  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-grid">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">🎯 Offset Explorer</h1>
            <p className="text-gray-400 text-sm mt-1">Understand how Kafka tracks consumer positions and delivery semantics.</p>
          </div>

          {/* Interactive offset slider */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">Interactive Partition Viewer</h2>

            {/* Message log */}
            <div className="overflow-x-auto pb-3">
              <div className="flex gap-1.5 min-w-max">
                {messages.map((msg) => {
                  const isConsumed = msg.offset < consumerOffset;
                  const isCurrent = msg.offset === consumerOffset;
                  const isCommitted = msg.offset < committedOffset;
                  return (
                    <motion.div
                      key={msg.offset}
                      className="w-28 border-2 rounded-xl p-2.5 text-xs flex-shrink-0 cursor-pointer"
                      style={{
                        borderColor: isCurrent ? "#3B82F6" : isConsumed ? "#22C55E40" : "#1E1E2E",
                        background: isCurrent ? "#3B82F615" : isConsumed ? "#22C55E08" : "#0A0A0F",
                      }}
                      onClick={() => setConsumerOffset(msg.offset)}
                      whileHover={{ scale: 1.03 }}
                    >
                      <div className="font-mono font-bold text-purple-400 mb-1">offset:{msg.offset}</div>
                      <div className="text-gray-500 mb-0.5">key: <span className="text-blue-400">{msg.key}</span></div>
                      <div className="text-gray-400 truncate">{msg.value}</div>
                      <div className="mt-1.5 flex gap-1">
                        {isCommitted && <span className="text-xs text-green-400">✓committed</span>}
                        {isCurrent && <span className="text-xs text-blue-400">◄ reading</span>}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400 mb-4">
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-500/30 border border-green-500/50 inline-block" /> Consumed</div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500/30 border border-blue-500 inline-block" /> Current read position</div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-black/50 border border-panel-border inline-block" /> Not yet consumed</div>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Consumer Offset: {consumerOffset}</label>
                <input
                  type="range" min={0} max={messages.length - 1} value={consumerOffset}
                  onChange={(e) => setConsumerOffset(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Committed Offset: {committedOffset}</label>
                <input
                  type="range" min={0} max={messages.length - 1} value={committedOffset}
                  onChange={(e) => setCommittedOffset(Number(e.target.value))}
                  className="w-full accent-green-500"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 mt-3">
              <div className="px-3 py-2 rounded-lg bg-black/20 text-xs">
                <div className="text-gray-500">Consumer Position</div>
                <div className="text-blue-400 font-bold text-lg">{consumerOffset}</div>
              </div>
              <div className="px-3 py-2 rounded-lg bg-black/20 text-xs">
                <div className="text-gray-500">Committed Offset</div>
                <div className="text-green-400 font-bold text-lg">{committedOffset}</div>
              </div>
              <div className="px-3 py-2 rounded-lg bg-black/20 text-xs">
                <div className="text-gray-500">Consumer Lag</div>
                <div className={`font-bold text-lg ${lag > 2 ? "text-red-400" : lag > 0 ? "text-orange-400" : "text-green-400"}`}>{lag}</div>
              </div>
              <div className="px-3 py-2 rounded-lg bg-black/20 text-xs">
                <div className="text-gray-500">Uncommitted</div>
                <div className="text-orange-400 font-bold text-lg">{Math.max(0, consumerOffset - committedOffset)}</div>
              </div>
            </div>
          </div>

          {/* Crash scenarios */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">Crash Scenarios</h2>
            <div className="flex gap-2 mb-4">
              {OFFSET_SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setActiveScenario(s.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: activeScenario === s.id ? "#A855F7" : "#1E1E2E",
                    background: activeScenario === s.id ? "#A855F720" : "transparent",
                    color: activeScenario === s.id ? "#C084FC" : "#6B7280",
                  }}
                >
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-400 mb-4">{scenario.description}</p>
            <div className="flex flex-wrap gap-2">
              {scenario.steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="px-3 py-2 rounded-xl text-xs font-medium border"
                    style={{ borderColor: `${step.color}40`, background: `${step.color}10`, color: step.color }}
                  >
                    {i + 1}. {step.label}
                  </motion.div>
                  {i < scenario.steps.length - 1 && <span className="text-gray-600">→</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Delivery semantics */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">Delivery Semantics</h2>
            <div className="flex gap-2 mb-4">
              {(Object.keys(DELIVERY_INFO) as DeliveryMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setActiveDelivery(mode)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    borderColor: activeDelivery === mode ? DELIVERY_INFO[mode].color : "#1E1E2E",
                    background: activeDelivery === mode ? `${DELIVERY_INFO[mode].color}20` : "transparent",
                    color: activeDelivery === mode ? DELIVERY_INFO[mode].color : "#6B7280",
                  }}
                >
                  {DELIVERY_INFO[mode].icon} {DELIVERY_INFO[mode].title}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDelivery}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-xl border p-4"
                style={{ borderColor: `${delivery.color}30`, background: `${delivery.color}08` }}
              >
                <div className="font-mono text-xs mb-2 text-gray-400">{delivery.config}</div>
                <p className="text-sm text-gray-300">{delivery.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
