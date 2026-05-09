"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useSimulationStore, ConsumerStatus } from "@/store/simulationStore";

const statusColor: Record<ConsumerStatus, string> = {
  active: "#22C55E",
  down: "#EF4444",
  idle: "#6B7280",
  rebalancing: "#F97316",
};

interface ConsumerPodCardProps {
  consumerId: string;
}

export function ConsumerPodCard({ consumerId }: ConsumerPodCardProps) {
  const consumer = useSimulationStore((s) => s.consumers.find((c) => c.id === consumerId));
  const partitions = useSimulationStore((s) => s.partitions);

  if (!consumer) return null;

  const color = statusColor[consumer.status];
  const isDown = consumer.status === "down";
  const isRebalancing = consumer.status === "rebalancing";

  return (
    <motion.div
      layout
      animate={{ opacity: isDown ? 0.4 : 1, scale: isDown ? 0.95 : 1 }}
      transition={{ duration: 0.4 }}
      className="relative rounded-xl border-2 p-3"
      style={{
        borderColor: `${color}60`,
        background: `${color}08`,
        boxShadow: isRebalancing ? `0 0 15px ${color}30` : "none",
      }}
    >
      {/* Pulse ring for rebalancing */}
      <AnimatePresence>
        {isRebalancing && (
          <motion.div
            className="absolute inset-0 rounded-xl"
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0.5, 0], scale: 1.05 }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            style={{ border: `2px solid ${color}` }}
          />
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2 mb-2">
        <motion.div
          className="text-lg"
          animate={isDown ? { rotate: [0, 10, -10, 0] } : {}}
          transition={{ repeat: isDown ? 0 : 0, duration: 0.5 }}
        >
          {isDown ? "💥" : "🟢"}
        </motion.div>
        <div>
          <div className="font-mono text-sm text-white truncate max-w-[120px]">{consumer.name}</div>
          <div className="text-xs text-gray-500">{consumer.groupId}</div>
        </div>
      </div>

      {/* Status */}
      <div
        className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mb-2"
        style={{ background: `${color}20`, color }}
      >
        {consumer.status.toUpperCase()}
      </div>

      {/* Partition assignments */}
      <div className="space-y-1">
        <div className="text-xs text-gray-500 mb-1">Partitions:</div>
        {consumer.assignedPartitions.length === 0 ? (
          <div className="text-xs text-gray-600 italic">no partitions assigned</div>
        ) : (
          consumer.assignedPartitions.map((pId) => {
            const partition = partitions.find((p) => p.id === pId);
            if (!partition) return null;
            const committed = partition.committedOffset[consumer.groupId] ?? 0;
            const current = partition.currentOffset;
            const lag = Math.max(0, current - committed);
            return (
              <div
                key={pId}
                className="flex items-center justify-between text-xs bg-black/20 rounded px-2 py-1"
              >
                <span className="text-purple-400">P{partition.index}</span>
                <span className="text-gray-400">offset: {committed}</span>
                {lag > 0 && (
                  <span className="text-orange-400">lag: {lag}</span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Down overlay */}
      <AnimatePresence>
        {isDown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-xl flex items-center justify-center backdrop-blur-sm"
            style={{ background: "rgba(239,68,68,0.2)" }}
          >
            <div className="text-center">
              <div className="text-2xl">💥</div>
              <div className="text-xs font-bold text-red-400 mt-1">POD DOWN</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
