"use client";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSimulationStore } from "@/store/simulationStore";
import { SCENARIOS, ScenarioStep } from "@/utils/scenarios";
import { BrokerNode } from "@/components/viz/BrokerNode";
import { ConsumerPodCard } from "@/components/viz/ConsumerPodCard";
import { PartitionLog } from "@/components/viz/PartitionLog";

// Message particle that flies from producer to broker
function MessageParticle({ from, to, color = "#3B82F6", label = "msg" }: {
  from: string; to: string; color?: string; label?: string;
}) {
  return (
    <motion.div
      className="absolute z-20 px-2 py-0.5 rounded-full text-xs font-mono font-bold shadow-lg pointer-events-none"
      style={{ background: color, color: "white", fontSize: "10px" }}
      initial={{ opacity: 0, scale: 0.5, x: 0, y: 0 }}
      animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1, 1, 0.5], x: [0, 120, 240], y: [0, -20, 0] }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
    >
      {label}
    </motion.div>
  );
}

export function SimulationCanvas({ scenarioId }: { scenarioId: string }) {
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const speed = useSimulationStore((s) => s.speed);
  const step = useSimulationStore((s) => s.step);
  const brokers = useSimulationStore((s) => s.brokers);
  const consumers = useSimulationStore((s) => s.consumers);
  const producers = useSimulationStore((s) => s.producers);
  const messages = useSimulationStore((s) => s.messages);

  const {
    setBrokerStatus, setConsumerStatus, setProducerStatus,
    addMessage, updateMessageStatus, reassignPartitions,
    electNewLeader, addEvent, incrementStep, pause, reset,
    setScenario
  } = useSimulationStore();

  const stepRef = useRef(step);
  stepRef.current = step;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  const currentStepData: ScenarioStep | undefined = scenario?.steps[step];

  // Auto-play simulation
  useEffect(() => {
    if (!isPlaying || !scenario) return;
    const ms = 2000 / speed;
    intervalRef.current = setInterval(() => {
      const s = stepRef.current;
      if (s >= scenario.steps.length) {
        pause();
        return;
      }
      runScenarioStep(scenarioId, s);
      incrementStep();
    }, ms);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, scenarioId]);

  // Reset when scenario changes
  useEffect(() => {
    setScenario(scenarioId as any);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioId]);

  function runScenarioStep(id: string, s: number) {
    const stepData = SCENARIOS.find((sc) => sc.id === id)?.steps[s];
    if (stepData) {
      addEvent({ type: stepData.eventType, message: stepData.description, component: stepData.highlight });
    }

    if (id === "normal-flow") {
      if (s === 1) {
        setProducerStatus("producer-1", "sending");
      } else if (s === 2) {
        addMessage({ key: "user-1", value: "payment-created", offset: 0, partitionId: "p0", status: "written" });
      } else if (s === 3) {
        addMessage({ key: "user-2", value: "payment-paid", offset: 0, partitionId: "p1", status: "written" });
      } else if (s === 4) {
        addMessage({ key: "user-3", value: "payment-failed", offset: 0, partitionId: "p2", status: "written" });
      } else if (s === 5) {
        setProducerStatus("producer-1", "active");
      } else if (s === 6) {
        setConsumerStatus("consumer-1", "active");
        setConsumerStatus("consumer-2", "active");
        setConsumerStatus("consumer-3", "active");
      } else if (s === 7) {
        messages.forEach((m) => updateMessageStatus(m.id, "consumed"));
      }
    }

    if (id === "pod-down") {
      if (s === 1) {
        setConsumerStatus("consumer-2", "down");
      } else if (s === 2) {
        setConsumerStatus("consumer-1", "rebalancing");
        setConsumerStatus("consumer-3", "rebalancing");
      } else if (s === 3) {
        reassignPartitions("consumer-1", ["p0", "p1"]);
        setConsumerStatus("consumer-1", "active");
        setConsumerStatus("consumer-3", "active");
      } else if (s === 4) {
        addEvent({ type: "warning", message: "Possible duplicate processing: P1 messages before offset commit", component: "p1" });
      } else if (s === 5) {
        addEvent({ type: "success", message: "System stabilized. Consumer lag recovering.", component: "consumer-group-a" });
      }
    }

    if (id === "broker-down") {
      if (s === 1) {
        setBrokerStatus("broker-1", "down");
      } else if (s === 2) {
        addEvent({ type: "rebalance", message: "Controller initiating leader election for P0", component: "p0" });
      } else if (s === 3) {
        electNewLeader("p0", "broker-2");
        setBrokerStatus("broker-2", "leader");
      } else if (s === 4) {
        setProducerStatus("producer-1", "sending");
      } else if (s === 5) {
        setProducerStatus("producer-1", "active");
        addEvent({ type: "warning", message: "RF reduced! Add new broker to restore full replication.", component: "broker-1" });
      }
    }

    if (id === "cluster-down") {
      if (s === 0) {
        setBrokerStatus("broker-1", "down");
        setBrokerStatus("broker-2", "down");
        setBrokerStatus("broker-3", "down");
      } else if (s === 1) {
        setProducerStatus("producer-1", "retrying");
      } else if (s === 2) {
        setConsumerStatus("consumer-1", "down");
        setConsumerStatus("consumer-2", "down");
        setConsumerStatus("consumer-3", "down");
      } else if (s === 4) {
        setBrokerStatus("broker-1", "recovering");
        setBrokerStatus("broker-2", "recovering");
        setBrokerStatus("broker-3", "recovering");
      } else if (s === 5) {
        setBrokerStatus("broker-1", "leader");
        setBrokerStatus("broker-2", "active");
        setBrokerStatus("broker-3", "active");
        setProducerStatus("producer-1", "active");
        setConsumerStatus("consumer-1", "active");
        setConsumerStatus("consumer-2", "active");
        setConsumerStatus("consumer-3", "active");
      }
    }

    if (id === "msk-multiaz") {
      if (s === 1) {
        setBrokerStatus("broker-1", "down");
      } else if (s === 3) {
        electNewLeader("p0", "broker-2");
        setBrokerStatus("broker-2", "leader");
      } else if (s === 5) {
        setBrokerStatus("broker-1", "active");
        addEvent({ type: "info", message: "Broker-1 (AZ-A) rejoins as follower, syncing with ISR.", component: "broker-1" });
      }
    }
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Step description card */}
      <AnimatePresence mode="wait">
        {currentStepData && (
          <motion.div
            key={step}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="rounded-xl border p-3"
            style={{
              borderColor: "#A855F740",
              background: "linear-gradient(135deg, #A855F710, #3B82F608)",
            }}
          >
            <div className="text-xs text-purple-400 font-semibold mb-1 uppercase tracking-wider">
              Step {step + 1}/{scenario?.steps.length} — {currentStepData.title}
            </div>
            <div className="text-sm text-gray-300">{currentStepData.description}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main visual area */}
      <div className="flex-1 grid grid-rows-3 gap-3 min-h-0">
        {/* Producers row */}
        <div className="border border-panel-border rounded-xl p-3 bg-panel">
          <div className="text-xs text-blue-400 font-semibold mb-2 uppercase tracking-wider">
            📤 Producers
          </div>
          <div className="flex gap-3">
            {producers.map((p) => (
              <motion.div
                key={p.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 text-sm"
                style={{
                  borderColor: p.status === "retrying" ? "#EF444460" : p.status === "sending" ? "#3B82F6" : "#3B82F640",
                  background: p.status === "retrying" ? "#EF444410" : "#3B82F610",
                }}
                animate={{ scale: p.status === "sending" ? [1, 1.02, 1] : 1 }}
                transition={{ repeat: p.status === "sending" ? Infinity : 0, duration: 0.5 }}
              >
                <span>📦</span>
                <div>
                  <div className="font-medium text-white">{p.name}</div>
                  <div className="text-xs" style={{ color: p.status === "retrying" ? "#EF4444" : "#3B82F6" }}>
                    {p.status} · acks={p.acksConfig} · sent:{p.messagesSent}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Brokers row */}
        <div className="border border-panel-border rounded-xl p-3 bg-panel">
          <div className="text-xs text-purple-400 font-semibold mb-2 uppercase tracking-wider">
            🖥️ Kafka Brokers (Cluster)
          </div>
          <div className="grid grid-cols-3 gap-3 h-[calc(100%-24px)]">
            {brokers.map((b) => (
              <BrokerNode key={b.id} brokerId={b.id} showAZ={scenarioId === "msk-multiaz"} />
            ))}
          </div>
        </div>

        {/* Consumers row */}
        <div className="border border-panel-border rounded-xl p-3 bg-panel">
          <div className="text-xs text-green-400 font-semibold mb-2 uppercase tracking-wider">
            📥 Consumer Group (consumer-group-a)
          </div>
          <div className="grid grid-cols-3 gap-3 h-[calc(100%-24px)]">
            {consumers.map((c) => (
              <ConsumerPodCard key={c.id} consumerId={c.id} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
