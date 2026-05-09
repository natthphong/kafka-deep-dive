"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { SimulationCanvas } from "@/components/viz/SimulationCanvas";
import { PartitionLog } from "@/components/viz/PartitionLog";
import { PlaybackControls } from "@/components/controls/PlaybackControls";
import { EventLog } from "@/components/info/EventLog";
import { SCENARIOS } from "@/utils/scenarios";
import { useSimulationStore } from "@/store/simulationStore";

const CONCEPT_DESCRIPTIONS: Record<string, { title: string; points: string[] }> = {
  "normal-flow": {
    title: "Normal Kafka Flow",
    points: [
      "Producer writes to topic → leader broker receives",
      "Leader replicates to follower brokers",
      "Ack returned when ISR count satisfied",
      "Consumer group reads from assigned partitions",
      "Offsets committed after processing",
    ],
  },
  "pod-down": {
    title: "Consumer Rebalance",
    points: [
      "heartbeat.interval.ms controls liveness check",
      "session.timeout.ms triggers rebalance on timeout",
      "Group Coordinator manages partition assignment",
      "All consumers stop during rebalance (stop-the-world)",
      "At-least-once: uncommitted messages re-processed",
    ],
  },
  "broker-down": {
    title: "Leader Election",
    points: [
      "Kafka Controller detects broker failure",
      "New leader elected from ISR",
      "Producer/consumer metadata refreshed automatically",
      "ISR shrinks when broker is removed",
      "Replication factor protection: need RF > 1",
    ],
  },
  "cluster-down": {
    title: "Cluster Outage Impact",
    points: [
      "Producer buffers messages in memory (max.block.ms)",
      "Consumer poll loop fails, triggers reconnect",
      "Circuit breaker pattern recommended",
      "Written messages persist on disk (if not corrupted)",
      "MSK: automatic detection + CloudWatch alerts",
    ],
  },
  "msk-multiaz": {
    title: "MSK Multi-AZ Architecture",
    points: [
      "MSK auto-manages broker placement across AZs",
      "Leader election handled by MSK control plane",
      "Clients use TLS + IAM/SASL for auth",
      "CloudWatch metrics: UnderReplicatedPartitions",
      "MSK Serverless: auto-scaling capacity",
    ],
  },
};

export default function SimulatePage() {
  const [activeScenario, setActiveScenario] = useState(SCENARIOS[0].id);
  const setScenario = useSimulationStore((s) => s.setScenario);
  const isPlaying = useSimulationStore((s) => s.isPlaying);

  const concepts = CONCEPT_DESCRIPTIONS[activeScenario] || CONCEPT_DESCRIPTIONS["normal-flow"];

  function handleSelectScenario(id: string) {
    setActiveScenario(id);
    setScenario(id as any);
  }

  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />

      {/* Left Panel — Scenario selector */}
      <div className="w-52 flex-shrink-0 border-r border-panel-border flex flex-col bg-panel overflow-y-auto">
        <div className="p-3 border-b border-panel-border">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Scenarios</div>
          <div className="space-y-1.5">
            {SCENARIOS.map((sc) => (
              <motion.button
                key={sc.id}
                onClick={() => handleSelectScenario(sc.id)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full text-left rounded-xl border px-3 py-2.5 transition-all"
                style={{
                  borderColor: activeScenario === sc.id ? sc.color : "#1E1E2E",
                  background: activeScenario === sc.id ? `${sc.color}15` : "transparent",
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{sc.icon}</span>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: activeScenario === sc.id ? sc.color : "#9CA3AF" }}>
                      {sc.title}
                    </div>
                    <div className="text-xs text-gray-600 mt-0.5">{sc.subtitle}</div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Playback in left panel */}
        <div className="p-3 border-b border-panel-border">
          <PlaybackControls />
        </div>

        {/* Acks config */}
        <div className="p-3">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Producer Config</div>
          {["0", "1", "all"].map((ack) => (
            <div key={ack} className="flex items-center gap-2 text-xs py-1.5 border-b border-panel-border last:border-0">
              <span className="font-mono text-blue-400">acks={ack}</span>
              <span className="text-gray-600 flex-1">
                {ack === "0" ? "fire & forget" : ack === "1" ? "leader only" : "all ISR"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Center — Main canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="h-12 flex items-center px-4 border-b border-panel-border bg-panel/80 gap-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{SCENARIOS.find((s) => s.id === activeScenario)?.icon}</span>
            <span className="font-semibold text-white text-sm">
              {SCENARIOS.find((s) => s.id === activeScenario)?.title}
            </span>
          </div>
          {isPlaying && (
            <motion.div
              className="flex items-center gap-1.5 text-xs text-green-400"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <div className="w-2 h-2 rounded-full bg-green-400" />
              SIMULATING
            </motion.div>
          )}
        </div>

        <div className="flex flex-1 min-h-0 gap-0">
          {/* Simulation area */}
          <div className="flex-1 p-4 overflow-y-auto">
            <SimulationCanvas scenarioId={activeScenario} />
          </div>

          {/* Partition log column */}
          <div className="w-64 flex-shrink-0 border-l border-panel-border p-3 overflow-y-auto">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Partition Logs</div>
            <PartitionLog />
          </div>
        </div>
      </div>

      {/* Right Panel — Concepts + Event log */}
      <div className="w-64 flex-shrink-0 border-l border-panel-border flex flex-col bg-panel overflow-hidden">
        {/* Key concepts */}
        <div className="p-3 border-b border-panel-border">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            💡 {concepts.title}
          </div>
          <ul className="space-y-1.5">
            {concepts.points.map((p, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="text-xs text-gray-400 flex items-start gap-1.5"
              >
                <span className="text-purple-400 flex-shrink-0 mt-0.5">•</span>
                <span>{p}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Event log */}
        <div className="flex-1 p-3 min-h-0 overflow-y-auto">
          <EventLog />
        </div>
      </div>
    </div>
  );
}
