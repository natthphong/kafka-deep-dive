"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useSimulationStore, BrokerStatus } from "@/store/simulationStore";

const statusColor: Record<BrokerStatus, string> = {
  active: "#A855F7",
  leader: "#EAB308",
  follower: "#6B7280",
  down: "#EF4444",
  recovering: "#F97316",
};

const statusLabel: Record<BrokerStatus, string> = {
  active: "Active",
  leader: "Leader",
  follower: "Follower",
  down: "DOWN",
  recovering: "Recovering",
};

interface BrokerNodeProps {
  brokerId: string;
  showAZ?: boolean;
}

export function BrokerNode({ brokerId, showAZ = false }: BrokerNodeProps) {
  const broker = useSimulationStore((s) => s.brokers.find((b) => b.id === brokerId));
  const partitions = useSimulationStore((s) => s.partitions);
  const selected = useSimulationStore((s) => s.selectedBroker);
  const selectBroker = useSimulationStore((s) => s.selectBroker);

  if (!broker) return null;

  const color = statusColor[broker.status];
  const isSelected = selected === brokerId;
  const isDown = broker.status === "down";

  const myPartitions = partitions.filter(
    (p) => p.leaderId === broker.id || p.followerIds.includes(broker.id)
  );

  return (
    <motion.div
      layout
      onClick={() => selectBroker(isSelected ? null : brokerId)}
      animate={{
        opacity: isDown ? 0.5 : 1,
        scale: isDown ? 0.95 : 1,
      }}
      whileHover={{ scale: isDown ? 0.95 : 1.02 }}
      transition={{ duration: 0.3 }}
      className="relative cursor-pointer rounded-xl border-2 p-3 transition-all"
      style={{
        borderColor: isSelected ? color : isDown ? "#EF4444" : `${color}50`,
        background: isDown
          ? "rgba(239,68,68,0.05)"
          : `linear-gradient(135deg, ${color}10, ${color}05)`,
        boxShadow: isSelected ? `0 0 20px ${color}40` : "none",
      }}
    >
      {/* Status indicator */}
      <motion.div
        className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full border-2 border-panel-dark"
        style={{ background: color }}
        animate={isDown ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ repeat: isDown ? Infinity : 0, duration: 1 }}
      />

      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="text-lg">🖥️</div>
        <div>
          <div className="font-semibold text-sm text-white">{broker.name}</div>
          {showAZ && broker.az && (
            <div className="text-xs text-gray-500">{broker.az}</div>
          )}
        </div>
      </div>

      {/* Status badge */}
      <div
        className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mb-2"
        style={{ background: `${color}20`, color }}
      >
        {statusLabel[broker.status]}
      </div>

      {/* Partition chips */}
      <div className="flex flex-wrap gap-1">
        {myPartitions.map((p) => {
          const isLeader = p.leaderId === broker.id;
          return (
            <div
              key={p.id}
              className="text-xs px-1.5 py-0.5 rounded font-mono"
              style={{
                background: isLeader ? "#EAB30820" : "#6B728020",
                color: isLeader ? "#EAB308" : "#6B7280",
                border: `1px solid ${isLeader ? "#EAB30840" : "#6B728040"}`,
              }}
            >
              {isLeader ? "👑" : "📋"} P{p.index}
            </div>
          );
        })}
      </div>

      {/* Messages sent/received counter */}
      <div className="mt-2 text-xs text-gray-600">
        {broker.partitions.length} replica(s)
      </div>

      {/* Down overlay */}
      <AnimatePresence>
        {isDown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(239,68,68,0.15)" }}
          >
            <motion.span
              className="text-2xl"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              💀
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
