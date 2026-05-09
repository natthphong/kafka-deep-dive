"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";

const TOPIC_DATA = [
  {
    id: "payment-events",
    name: "payment-events",
    partitions: [
      {
        index: 0,
        leader: "Broker 1",
        messages: [
          { offset: 0, key: "user-123", value: "payment-created", ts: "10:00:01" },
          { offset: 1, key: "user-456", value: "payment-paid", ts: "10:00:03" },
          { offset: 2, key: "user-123", value: "payment-refunded", ts: "10:00:05" },
        ],
      },
      {
        index: 1,
        leader: "Broker 2",
        messages: [
          { offset: 0, key: "user-789", value: "payment-created", ts: "10:00:02" },
          { offset: 1, key: "user-789", value: "payment-failed", ts: "10:00:04" },
        ],
      },
      {
        index: 2,
        leader: "Broker 3",
        messages: [
          { offset: 0, key: "user-321", value: "payment-created", ts: "10:00:02" },
          { offset: 1, key: "user-321", value: "payment-paid", ts: "10:00:06" },
          { offset: 2, key: "user-321", value: "payment-settled", ts: "10:00:08" },
        ],
      },
    ],
  },
  {
    id: "order-events",
    name: "order-events",
    partitions: [
      {
        index: 0,
        leader: "Broker 2",
        messages: [
          { offset: 0, key: "order-001", value: "order-placed", ts: "10:01:00" },
          { offset: 1, key: "order-002", value: "order-placed", ts: "10:01:02" },
        ],
      },
      {
        index: 1,
        leader: "Broker 3",
        messages: [
          { offset: 0, key: "order-003", value: "order-placed", ts: "10:01:01" },
          { offset: 1, key: "order-003", value: "order-shipped", ts: "10:01:05" },
        ],
      },
    ],
  },
];

export default function TopicPartitionPage() {
  const [selectedTopic, setSelectedTopic] = useState("payment-events");
  const [selectedPartition, setSelectedPartition] = useState<number | null>(null);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);

  const topic = TOPIC_DATA.find((t) => t.id === selectedTopic)!;

  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-12 flex items-center px-4 border-b border-panel-border bg-panel/80">
          <h1 className="font-bold text-white">📂 Topics & Partitions</h1>
          <p className="text-xs text-gray-500 ml-3">Explore how messages are distributed across partitions</p>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Topic selector */}
          <div className="w-48 border-r border-panel-border bg-panel p-3 flex-shrink-0">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Topics</div>
            {TOPIC_DATA.map((t) => (
              <motion.button
                key={t.id}
                onClick={() => { setSelectedTopic(t.id); setSelectedPartition(null); }}
                whileHover={{ scale: 1.01 }}
                className="w-full text-left px-3 py-2.5 rounded-xl border mb-1.5 transition-all"
                style={{
                  borderColor: selectedTopic === t.id ? "#A855F7" : "#1E1E2E",
                  background: selectedTopic === t.id ? "#A855F715" : "transparent",
                  color: selectedTopic === t.id ? "#C084FC" : "#9CA3AF",
                }}
              >
                <div className="text-sm font-medium">📂 {t.name}</div>
                <div className="text-xs text-gray-600">{t.partitions.length} partitions</div>
              </motion.button>
            ))}

            <div className="mt-4 p-3 rounded-xl bg-black/20 border border-panel-border text-xs space-y-2">
              <div className="font-semibold text-gray-300">Key Concepts</div>
              <div className="text-gray-500 space-y-1.5">
                <p>🔑 Same <strong className="text-blue-400">key</strong> → same partition</p>
                <p>📋 Order guaranteed <strong className="text-yellow-400">within</strong> partition</p>
                <p>🔢 Offset is <strong className="text-purple-400">immutable</strong></p>
              </div>
            </div>
          </div>

          {/* Partition view */}
          <div className="flex-1 p-4 overflow-y-auto">
            {/* Key highlight input */}
            <div className="flex items-center gap-3 mb-4">
              <div className="text-sm text-gray-400">Filter by key:</div>
              <input
                type="text"
                placeholder="e.g. user-123"
                value={highlightKey ?? ""}
                onChange={(e) => setHighlightKey(e.target.value || null)}
                className="px-3 py-1.5 rounded-lg bg-panel border border-panel-border text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 font-mono"
              />
              {highlightKey && (
                <button onClick={() => setHighlightKey(null)} className="text-xs text-gray-500 hover:text-gray-300">
                  ✕ Clear
                </button>
              )}
            </div>

            <div className="space-y-4">
              {topic.partitions.map((partition) => (
                <motion.div
                  key={partition.index}
                  layout
                  className="rounded-2xl border overflow-hidden"
                  style={{
                    borderColor: selectedPartition === partition.index ? "#A855F7" : "#1E1E2E",
                  }}
                  onClick={() => setSelectedPartition(selectedPartition === partition.index ? null : partition.index)}
                >
                  {/* Partition header */}
                  <div className="flex items-center gap-3 px-4 py-3 bg-panel border-b border-panel-border cursor-pointer">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      {partition.index}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-white">Partition {partition.index}</div>
                      <div className="text-xs text-gray-500">{partition.messages.length} messages</div>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                        👑 {partition.leader}
                      </span>
                      <span className="text-gray-500 text-sm">{selectedPartition === partition.index ? "▼" : "▶"}</span>
                    </div>
                  </div>

                  {/* Offset log */}
                  <div className="bg-black/20 overflow-hidden">
                    {/* Visual log representation */}
                    <div className="flex gap-0 overflow-x-auto p-4">
                      {partition.messages.map((msg, i) => {
                        const isHighlighted = highlightKey ? msg.key === highlightKey : false;
                        return (
                          <div key={msg.offset} className="flex items-start">
                            <motion.div
                              className="flex-shrink-0 border-2 rounded-xl p-3 text-xs mr-2 cursor-default w-40"
                              style={{
                                borderColor: isHighlighted ? "#3B82F6" : "#2A2A3E",
                                background: isHighlighted ? "#3B82F615" : "#111116",
                                boxShadow: isHighlighted ? "0 0 15px #3B82F630" : "none",
                              }}
                              whileHover={{ scale: 1.02 }}
                            >
                              <div className="flex items-center gap-1 mb-1.5">
                                <span className="font-mono text-gray-500">offset:</span>
                                <span className="font-mono font-bold text-purple-400">{msg.offset}</span>
                              </div>
                              <div className="space-y-1">
                                <div>
                                  <span className="text-gray-600">key: </span>
                                  <span className="font-mono text-blue-400">{msg.key}</span>
                                </div>
                                <div>
                                  <span className="text-gray-600">val: </span>
                                  <span className="font-mono text-green-400 text-xs">{msg.value}</span>
                                </div>
                                <div className="text-gray-600">{msg.ts}</div>
                              </div>
                            </motion.div>
                            {i < partition.messages.length - 1 && (
                              <div className="flex items-center self-center mr-2 text-gray-600">→</div>
                            )}
                          </div>
                        );
                      })}
                      {/* Append indicator */}
                      <div className="flex items-center self-center">
                        <div className="border-2 border-dashed border-gray-700 rounded-xl p-3 text-xs text-gray-600 w-40 text-center">
                          next write →
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {selectedPartition === partition.index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-4 pb-4 border-t border-panel-border pt-3"
                        >
                          <div className="grid grid-cols-3 gap-4 text-xs">
                            <div className="bg-panel rounded-xl p-3">
                              <div className="text-gray-500 mb-1">Replication</div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="status-dot leader" />
                                  <span className="text-yellow-400">{partition.leader} (Leader)</span>
                                </div>
                                {["Broker 1","Broker 2","Broker 3"].filter(b => b !== partition.leader).map(b => (
                                  <div key={b} className="flex items-center gap-1.5">
                                    <span className="status-dot" style={{ background: "#6B7280" }} />
                                    <span className="text-gray-500">{b} (Follower)</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="bg-panel rounded-xl p-3">
                              <div className="text-gray-500 mb-1">Stats</div>
                              <div className="space-y-1 text-gray-400">
                                <div>Messages: <span className="text-white">{partition.messages.length}</span></div>
                                <div>Latest offset: <span className="text-purple-400">{partition.messages.length - 1}</span></div>
                                <div>RF: <span className="text-white">3</span></div>
                              </div>
                            </div>
                            <div className="bg-panel rounded-xl p-3">
                              <div className="text-gray-500 mb-1">Unique Keys</div>
                              <div className="space-y-1">
                                {[...new Set(partition.messages.map(m => m.key))].map(k => (
                                  <div key={k} className="font-mono text-blue-400">{k}</div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
