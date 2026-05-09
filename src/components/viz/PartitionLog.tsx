"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useSimulationStore } from "@/store/simulationStore";

export function PartitionLog() {
  const partitions = useSimulationStore((s) => s.partitions);
  const messages = useSimulationStore((s) => s.messages);
  const selected = useSimulationStore((s) => s.selectedPartition);
  const selectPartition = useSimulationStore((s) => s.selectPartition);
  const consumers = useSimulationStore((s) => s.consumers);

  return (
    <div className="space-y-3">
      {partitions.map((partition) => {
        const partitionMsgs = messages.filter((m) => m.partitionId === partition.id);
        const isSelected = selected === partition.id;

        return (
          <motion.div
            key={partition.id}
            layout
            onClick={() => selectPartition(isSelected ? null : partition.id)}
            className="rounded-xl border-2 cursor-pointer transition-all overflow-hidden"
            style={{
              borderColor: isSelected ? "#A855F7" : "#1E1E2E",
              background: isSelected ? "#A855F708" : "#11111680",
            }}
            whileHover={{ borderColor: "#A855F760" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <span className="text-sm font-semibold text-purple-300">
                  Partition {partition.index}
                </span>
                <span className="text-xs text-gray-500 font-mono">({partition.topicId})</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-yellow-400">
                  👑 Broker {partition.leaderId.replace("broker-", "")}
                </span>
                <span className="text-gray-500">
                  offset: {partition.currentOffset}
                </span>
              </div>
            </div>

            {/* ISR row */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/20 text-xs">
              <span className="text-gray-500">ISR:</span>
              {[partition.leaderId, ...partition.followerIds].map((bid) => (
                <span
                  key={bid}
                  className="px-1.5 py-0.5 rounded font-mono"
                  style={{
                    background: bid === partition.leaderId ? "#EAB30820" : "#6B728020",
                    color: bid === partition.leaderId ? "#EAB308" : "#9CA3AF",
                  }}
                >
                  {bid === partition.leaderId ? "👑" : "📋"} B{bid.replace("broker-", "")}
                </span>
              ))}
            </div>

            {/* Message log */}
            <div className="px-3 py-2 space-y-1 min-h-[60px]">
              {partitionMsgs.length === 0 ? (
                <div className="text-xs text-gray-600 italic">No messages yet...</div>
              ) : (
                <AnimatePresence>
                  {partitionMsgs.slice(-5).map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 text-xs log-entry"
                    >
                      <span className="font-mono text-gray-500 w-8">
                        [{msg.offset}]
                      </span>
                      <span
                        className="flex-1 font-mono truncate"
                        style={{
                          color:
                            msg.status === "consumed"
                              ? "#22C55E"
                              : msg.status === "written"
                              ? "#E8E8F0"
                              : "#6B7280",
                        }}
                      >
                        {msg.value}
                      </span>
                      <span className="text-gray-600">
                        {msg.status === "consumed" ? "✓" : msg.status === "written" ? "📝" : "⏳"}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Consumer offsets */}
            <div className="flex flex-wrap gap-2 px-3 py-2 border-t border-white/5 text-xs">
              {consumers.map((c) => {
                const offset = partition.committedOffset[c.groupId] ?? 0;
                const assigns = c.assignedPartitions.includes(partition.id);
                return (
                  <div
                    key={c.id}
                    className="flex items-center gap-1 px-2 py-0.5 rounded"
                    style={{
                      background: assigns ? "#22C55E15" : "#6B728010",
                      color: assigns ? "#22C55E" : "#6B7280",
                    }}
                  >
                    <span>{assigns ? "🔵" : "⚪"}</span>
                    <span className="font-mono">{c.name.replace("consumer-pod-", "C")}</span>
                    <span>@{offset}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
