"use client";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";

export default function ReplicationPage() {
  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-grid">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">🔄 Replication, Leader & Follower</h1>
            <p className="text-gray-400 text-sm mt-1">How Kafka ensures fault tolerance through data replication.</p>
          </div>

          {/* Replication diagram */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-5">Partition Replication (RF=3)</h2>
            <div className="flex gap-4 items-start flex-wrap">
              {/* Producer */}
              <div className="flex flex-col items-center gap-2">
                <div className="px-4 py-3 rounded-xl border-2 border-blue-500/40 bg-blue-500/10 text-center">
                  <div className="text-2xl">📤</div>
                  <div className="text-xs font-bold text-blue-400 mt-1">Producer</div>
                </div>
                <div className="text-xs text-gray-500">sends message</div>
              </div>

              <div className="flex items-center self-center text-gray-500 text-xl mt-0">→</div>

              {/* Leader broker */}
              <div className="flex flex-col items-center gap-2">
                <div className="px-4 py-4 rounded-xl border-2 border-yellow-500/60 bg-yellow-500/10 text-center relative">
                  <div className="absolute -top-2 -right-2 text-sm">👑</div>
                  <div className="text-2xl">🖥️</div>
                  <div className="text-xs font-bold text-yellow-400 mt-1">Broker 1</div>
                  <div className="text-xs text-gray-500">LEADER</div>
                  <div className="mt-2 text-xs font-mono bg-black/20 rounded px-2 py-1 text-purple-400">P0 replica</div>
                </div>
                <div className="text-xs text-gray-500">receives + stores</div>
              </div>

              {/* Arrows down to followers */}
              <div className="flex flex-col gap-2 self-center">
                <motion.div
                  className="text-yellow-400 text-xl"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >→</motion.div>
                <motion.div
                  className="text-yellow-400 text-xl"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.3 }}
                >→</motion.div>
              </div>

              {/* Follower brokers */}
              <div className="flex flex-col gap-3">
                {[
                  { id: "Broker 2", az: "AZ-B" },
                  { id: "Broker 3", az: "AZ-C" },
                ].map((b) => (
                  <div key={b.id} className="flex flex-col items-center gap-1">
                    <div className="px-4 py-3 rounded-xl border-2 border-gray-500/30 bg-gray-500/08 text-center">
                      <div className="text-xl">🖥️</div>
                      <div className="text-xs font-bold text-gray-400">{b.id}</div>
                      <div className="text-xs text-gray-600">FOLLOWER · {b.az}</div>
                      <div className="mt-1 text-xs font-mono bg-black/20 rounded px-2 py-0.5 text-gray-500">P0 replica</div>
                    </div>
                    <div className="text-xs text-gray-600">syncs from leader</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ISR explanation */}
            <div className="mt-5 rounded-xl bg-black/20 border border-panel-border p-4">
              <div className="font-semibold text-sm text-white mb-3">ISR — In-Sync Replicas</div>
              <div className="flex gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400">
                  <span className="font-bold">✓ ISR</span>
                  <span>= Leader caught up within replica.lag.time.max.ms</span>
                </div>
                <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                  <span className="font-bold">✗ OSR</span>
                  <span>= Out-of-sync, too far behind leader</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="bg-panel rounded-xl p-2 border border-yellow-500/20">
                  <div className="text-yellow-400 font-semibold">Broker 1 (Leader)</div>
                  <div className="status-dot leader mt-1" /> <span className="text-green-400 ml-1">In ISR</span>
                </div>
                <div className="bg-panel rounded-xl p-2 border border-green-500/20">
                  <div className="text-gray-400 font-semibold">Broker 2 (Follower)</div>
                  <div className="status-dot active mt-1" /> <span className="text-green-400 ml-1">In ISR</span>
                </div>
                <div className="bg-panel rounded-xl p-2 border border-green-500/20">
                  <div className="text-gray-400 font-semibold">Broker 3 (Follower)</div>
                  <div className="status-dot active mt-1" /> <span className="text-green-400 ml-1">In ISR</span>
                </div>
              </div>
            </div>
          </div>

          {/* acks config table */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">Producer Ack Settings</h2>
            <div className="space-y-3">
              {[
                { ack: "0", label: "Fire & Forget", color: "#EF4444", durability: "None", latency: "Lowest", use: "Metrics, Logs" },
                { ack: "1", label: "Leader Ack", color: "#F97316", durability: "Medium", latency: "Low", use: "General use" },
                { ack: "all", label: "All ISR Ack", color: "#22C55E", durability: "Highest", latency: "Higher", use: "Financial, critical" },
              ].map((a) => (
                <div
                  key={a.ack}
                  className="flex items-center gap-4 p-3 rounded-xl border text-sm"
                  style={{ borderColor: `${a.color}30`, background: `${a.color}08` }}
                >
                  <code className="font-mono font-bold px-2 py-1 rounded" style={{ background: `${a.color}20`, color: a.color }}>
                    acks={a.ack}
                  </code>
                  <span className="font-medium text-white w-28">{a.label}</span>
                  <div className="flex gap-4 text-xs text-gray-400 flex-1">
                    <span>Durability: <strong style={{ color: a.color }}>{a.durability}</strong></span>
                    <span>Latency: <strong className="text-white">{a.latency}</strong></span>
                    <span>Use case: <strong className="text-gray-300">{a.use}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key configs */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">Key Replication Configs</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { key: "replication.factor", val: "3", desc: "Number of copies per partition" },
                { key: "min.insync.replicas", val: "2", desc: "Minimum ISR for acks=all writes" },
                { key: "replica.lag.time.max.ms", val: "30000", desc: "Max lag before follower removed from ISR" },
                { key: "unclean.leader.election.enable", val: "false", desc: "Allow non-ISR leaders (data loss risk)" },
              ].map((c) => (
                <div key={c.key} className="bg-black/20 rounded-xl p-3 border border-panel-border">
                  <code className="text-purple-400 block mb-1">{c.key}</code>
                  <div className="text-yellow-400 font-bold mb-1">{c.val}</div>
                  <div className="text-gray-500">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
