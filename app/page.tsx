"use client";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";

const COMPONENTS = [
  { label: "Producer", color: "#3B82F6", icon: "📤", desc: "Publishes messages to topics" },
  { label: "Broker", color: "#A855F7", icon: "🖥️", desc: "Stores and serves messages" },
  { label: "Topic", color: "#8B5CF6", icon: "📂", desc: "Named stream of messages" },
  { label: "Partition", color: "#6366F1", icon: "📋", desc: "Ordered log within a topic" },
  { label: "Offset", color: "#0EA5E9", icon: "🎯", desc: "Unique position of a message" },
  { label: "Consumer", color: "#22C55E", icon: "📥", desc: "Reads messages from topics" },
  { label: "Consumer Group", color: "#16A34A", icon: "👥", desc: "Parallel consumer coordination" },
  { label: "Leader", color: "#EAB308", icon: "👑", desc: "Primary replica for writes/reads" },
  { label: "Follower", color: "#6B7280", icon: "📋", desc: "Replica that syncs from leader" },
  { label: "ISR", color: "#F97316", icon: "🔄", desc: "In-Sync Replicas — caught up" },
  { label: "ZooKeeper", color: "#EC4899", icon: "🐘", desc: "Cluster coordination (legacy)" },
  { label: "Amazon MSK", color: "#FF9900", icon: "☁️", desc: "Managed Kafka on AWS" },
];

const FLOW_STEPS = [
  { step: 1, label: "Producer sends", color: "#3B82F6", icon: "📤" },
  { step: 2, label: "Leader receives", color: "#EAB308", icon: "👑" },
  { step: 3, label: "Replicated to followers", color: "#6B7280", icon: "📋" },
  { step: 4, label: "Ack sent back", color: "#22C55E", icon: "✅" },
  { step: 5, label: "Consumer reads", color: "#22C55E", icon: "📥" },
  { step: 6, label: "Offset committed", color: "#0EA5E9", icon: "🎯" },
];

export default function OverviewPage() {
  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-grid">
        <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
          {/* Hero */}
          <div className="text-center space-y-3 pt-4">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-bold kafka-gradient-text"
            >
              Apache Kafka & Amazon MSK
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-gray-400 max-w-xl mx-auto"
            >
              Deep-dive interactive learning platform. Understand distributed messaging through animations, simulations, and real failure scenarios.
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center gap-3 pt-2"
            >
              <a
                href="/simulate"
                className="px-5 py-2 rounded-xl font-semibold text-white text-sm"
                style={{ background: "linear-gradient(135deg, #3B82F6, #A855F7)" }}
              >
                ⚙️ Open Simulator →
              </a>
              <a
                href="/quiz"
                className="px-5 py-2 rounded-xl font-semibold text-sm border border-panel-border text-gray-300 hover:border-purple-500 transition-colors"
              >
                🧠 Take Quiz
              </a>
            </motion.div>
          </div>

          {/* Architecture diagram */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border border-panel-border bg-panel overflow-hidden"
          >
            <div className="p-4 border-b border-panel-border">
              <h2 className="font-bold text-white">Kafka Architecture Overview</h2>
              <p className="text-xs text-gray-500 mt-1">Visual data flow from producer to consumer</p>
            </div>
            <div className="p-6">
              {/* Architecture visual */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {/* Producer */}
                <div className="flex flex-col items-center gap-2">
                  <div className="px-4 py-3 rounded-xl border-2 border-blue-500/40 bg-blue-500/10 text-center">
                    <div className="text-2xl mb-1">📤</div>
                    <div className="text-xs font-bold text-blue-400">Producer</div>
                    <div className="text-xs text-gray-500 mt-1">Payment Service</div>
                  </div>
                </div>

                {/* Arrow */}
                <motion.div
                  className="text-2xl text-gray-500"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >→</motion.div>

                {/* Kafka Cluster */}
                <div className="flex flex-col gap-2 items-center">
                  <div className="text-xs text-gray-500 font-semibold mb-1">KAFKA CLUSTER</div>
                  <div className="flex gap-2">
                    {[
                      { label: "Broker 1", isLeader: true, az: "AZ-A" },
                      { label: "Broker 2", isLeader: false, az: "AZ-B" },
                      { label: "Broker 3", isLeader: false, az: "AZ-C" },
                    ].map((b) => (
                      <div
                        key={b.label}
                        className="px-3 py-2 rounded-xl border-2 text-center"
                        style={{
                          borderColor: b.isLeader ? "#EAB30860" : "#A855F740",
                          background: b.isLeader ? "#EAB30808" : "#A855F708",
                        }}
                      >
                        <div className="text-lg">{b.isLeader ? "👑" : "🖥️"}</div>
                        <div className="text-xs font-bold" style={{ color: b.isLeader ? "#EAB308" : "#A855F7" }}>
                          {b.label}
                        </div>
                        <div className="text-xs text-gray-500">{b.az}</div>
                        <div className="mt-1 space-y-0.5">
                          {["P0", "P1", "P2"].map((p) => (
                            <div key={p} className="text-xs px-1.5 py-0.5 rounded bg-black/30 text-gray-400 font-mono">{p}</div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Arrow */}
                <motion.div
                  className="text-2xl text-gray-500"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                >→</motion.div>

                {/* Consumer Group */}
                <div className="flex flex-col items-center gap-2">
                  <div className="text-xs text-gray-500 font-semibold mb-1">CONSUMER GROUP</div>
                  <div className="space-y-1.5">
                    {["Pod-1 (P0)", "Pod-2 (P1)", "Pod-3 (P2)"].map((pod) => (
                      <div
                        key={pod}
                        className="px-3 py-1.5 rounded-lg border border-green-500/30 bg-green-500/08 text-xs"
                      >
                        <span className="text-green-400">📥 {pod}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Topic/Partition detail */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="rounded-xl border border-panel-border bg-black/20 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span className="text-xs font-semibold text-purple-400">Partition {idx}</span>
                      <span className="text-xs text-yellow-400 ml-auto">👑 Broker {idx + 1}</span>
                    </div>
                    <div className="space-y-1">
                      {["payment-created", "payment-paid", "payment-failed"].slice(0, 2 + idx % 2).map((msg, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs font-mono">
                          <span className="text-gray-600">[{i}]</span>
                          <span className="text-gray-300">{msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Core components */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Core Components</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {COMPONENTS.map((c, i) => (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl border p-3 card-hover"
                  style={{ borderColor: `${c.color}30`, background: `${c.color}08` }}
                >
                  <div className="text-xl mb-1">{c.icon}</div>
                  <div className="font-semibold text-sm" style={{ color: c.color }}>{c.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{c.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Data flow steps */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Message Flow</h2>
            <div className="flex flex-wrap gap-2 items-center">
              {FLOW_STEPS.map((f, i) => (
                <div key={f.step} className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm"
                    style={{ borderColor: `${f.color}40`, background: `${f.color}10`, color: f.color }}
                  >
                    <span>{f.icon}</span>
                    <span className="font-medium">{f.step}. {f.label}</span>
                  </div>
                  {i < FLOW_STEPS.length - 1 && (
                    <span className="text-gray-600">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
