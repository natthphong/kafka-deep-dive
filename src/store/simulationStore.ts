// Kafka simulation state types and Zustand store
import { create } from "zustand";

export type BrokerStatus = "active" | "down" | "leader" | "follower" | "recovering";
export type ConsumerStatus = "active" | "down" | "idle" | "rebalancing";
export type ProducerStatus = "active" | "retrying" | "stopped" | "sending";
export type SimulationSpeed = 0.5 | 1 | 1.5 | 2 | 3;

export type ScenarioId =
  | "overview"
  | "normal-flow"
  | "producer-flow"
  | "topic-partition"
  | "offset"
  | "consumer-group"
  | "pod-down"
  | "broker-down"
  | "cluster-down"
  | "msk-multiaz"
  | "msk-failure";

export interface KafkaBroker {
  id: string;
  name: string;
  status: BrokerStatus;
  partitions: string[]; // partition IDs this broker hosts
  isLeaderOf: string[]; // partition IDs this broker leads
  az?: string; // availability zone (for MSK)
}

export interface KafkaPartition {
  id: string;
  topicId: string;
  index: number;
  leaderId: string; // broker ID
  followerIds: string[];
  messages: KafkaMessage[];
  committedOffset: Record<string, number>; // groupId -> offset
  currentOffset: number;
}

export interface KafkaMessage {
  id: string;
  key?: string;
  value: string;
  offset: number;
  partitionId: string;
  timestamp: number;
  status: "pending" | "written" | "consumed" | "processing";
}

export interface KafkaTopic {
  id: string;
  name: string;
  partitionCount: number;
  replicationFactor: number;
}

export interface ConsumerPod {
  id: string;
  name: string;
  groupId: string;
  status: ConsumerStatus;
  assignedPartitions: string[];
  currentOffset: Record<string, number>; // partitionId -> offset
}

export interface ProducerNode {
  id: string;
  name: string;
  status: ProducerStatus;
  acksConfig: "0" | "1" | "all";
  messagesSent: number;
}

export interface EventLogEntry {
  id: string;
  timestamp: number;
  type: "info" | "warning" | "error" | "success" | "rebalance";
  message: string;
  component?: string;
}

export interface SimulationState {
  // Meta
  activeScenario: ScenarioId;
  isPlaying: boolean;
  speed: SimulationSpeed;
  step: number;
  maxSteps: number;

  // Kafka entities
  brokers: KafkaBroker[];
  topics: KafkaTopic[];
  partitions: KafkaPartition[];
  consumers: ConsumerPod[];
  producers: ProducerNode[];
  messages: KafkaMessage[];

  // Event log
  eventLog: EventLogEntry[];

  // UI state
  highlightedComponent: string | null;
  selectedPartition: string | null;
  selectedBroker: string | null;
  tooltipContent: string | null;

  // Actions
  setScenario: (id: ScenarioId) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  nextStep: () => void;
  setSpeed: (speed: SimulationSpeed) => void;
  addEvent: (event: Omit<EventLogEntry, "id" | "timestamp">) => void;
  clearEvents: () => void;
  setBrokerStatus: (brokerId: string, status: BrokerStatus) => void;
  setConsumerStatus: (consumerId: string, status: ConsumerStatus) => void;
  setProducerStatus: (producerId: string, status: ProducerStatus) => void;
  addMessage: (message: Omit<KafkaMessage, "id" | "timestamp">) => void;
  updateMessageStatus: (msgId: string, status: KafkaMessage["status"]) => void;
  reassignPartitions: (consumerId: string, partitionIds: string[]) => void;
  electNewLeader: (partitionId: string, newLeaderId: string) => void;
  setHighlight: (component: string | null) => void;
  selectPartition: (id: string | null) => void;
  selectBroker: (id: string | null) => void;
  incrementStep: () => void;
}

// Helper to generate unique IDs
let _id = 0;
const genId = () => `evt-${++_id}-${Date.now()}`;

// ─────────────────────────────────────────────────────────
// Default / initial state builders
// ─────────────────────────────────────────────────────────

const defaultBrokers = (): KafkaBroker[] => [
  {
    id: "broker-1",
    name: "Broker 1",
    status: "leader",
    partitions: ["p0", "p1", "p2"],
    isLeaderOf: ["p0"],
    az: "AZ-A",
  },
  {
    id: "broker-2",
    name: "Broker 2",
    status: "active",
    partitions: ["p0", "p1", "p2"],
    isLeaderOf: ["p1"],
    az: "AZ-B",
  },
  {
    id: "broker-3",
    name: "Broker 3",
    status: "active",
    partitions: ["p0", "p1", "p2"],
    isLeaderOf: ["p2"],
    az: "AZ-C",
  },
];

const defaultPartitions = (): KafkaPartition[] => [
  {
    id: "p0",
    topicId: "payment-events",
    index: 0,
    leaderId: "broker-1",
    followerIds: ["broker-2", "broker-3"],
    messages: [],
    committedOffset: { "consumer-group-a": 0 },
    currentOffset: 0,
  },
  {
    id: "p1",
    topicId: "payment-events",
    index: 1,
    leaderId: "broker-2",
    followerIds: ["broker-1", "broker-3"],
    messages: [],
    committedOffset: { "consumer-group-a": 0 },
    currentOffset: 0,
  },
  {
    id: "p2",
    topicId: "payment-events",
    index: 2,
    leaderId: "broker-3",
    followerIds: ["broker-1", "broker-2"],
    messages: [],
    committedOffset: { "consumer-group-a": 0 },
    currentOffset: 0,
  },
];

const defaultConsumers = (): ConsumerPod[] => [
  {
    id: "consumer-1",
    name: "consumer-pod-1",
    groupId: "consumer-group-a",
    status: "active",
    assignedPartitions: ["p0"],
    currentOffset: { p0: 0 },
  },
  {
    id: "consumer-2",
    name: "consumer-pod-2",
    groupId: "consumer-group-a",
    status: "active",
    assignedPartitions: ["p1"],
    currentOffset: { p1: 0 },
  },
  {
    id: "consumer-3",
    name: "consumer-pod-3",
    groupId: "consumer-group-a",
    status: "active",
    assignedPartitions: ["p2"],
    currentOffset: { p2: 0 },
  },
];

const defaultProducers = (): ProducerNode[] => [
  {
    id: "producer-1",
    name: "Payment Service",
    status: "active",
    acksConfig: "all",
    messagesSent: 0,
  },
];

const defaultTopics = (): KafkaTopic[] => [
  {
    id: "payment-events",
    name: "payment-events",
    partitionCount: 3,
    replicationFactor: 3,
  },
  {
    id: "order-events",
    name: "order-events",
    partitionCount: 2,
    replicationFactor: 2,
  },
];

const getInitialState = () => ({
  activeScenario: "overview" as ScenarioId,
  isPlaying: false,
  speed: 1 as SimulationSpeed,
  step: 0,
  maxSteps: 10,
  brokers: defaultBrokers(),
  topics: defaultTopics(),
  partitions: defaultPartitions(),
  consumers: defaultConsumers(),
  producers: defaultProducers(),
  messages: [] as KafkaMessage[],
  eventLog: [] as EventLogEntry[],
  highlightedComponent: null as string | null,
  selectedPartition: null as string | null,
  selectedBroker: null as string | null,
  tooltipContent: null as string | null,
});

export const useSimulationStore = create<SimulationState>((set, get) => ({
  ...getInitialState(),

  setScenario: (id) => {
    const fresh = getInitialState();
    set({
      ...fresh,
      activeScenario: id,
      isPlaying: false,
      step: 0,
    });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  reset: () => {
    const { activeScenario } = get();
    const fresh = getInitialState();
    set({ ...fresh, activeScenario, isPlaying: false, step: 0 });
  },

  nextStep: () =>
    set((s) => ({ step: Math.min(s.step + 1, s.maxSteps) })),

  incrementStep: () =>
    set((s) => ({ step: s.step + 1 })),

  setSpeed: (speed) => set({ speed }),

  addEvent: (event) =>
    set((s) => ({
      eventLog: [
        { ...event, id: genId(), timestamp: Date.now() },
        ...s.eventLog.slice(0, 49), // keep last 50
      ],
    })),

  clearEvents: () => set({ eventLog: [] }),

  setBrokerStatus: (brokerId, status) =>
    set((s) => ({
      brokers: s.brokers.map((b) =>
        b.id === brokerId ? { ...b, status } : b
      ),
    })),

  setConsumerStatus: (consumerId, status) =>
    set((s) => ({
      consumers: s.consumers.map((c) =>
        c.id === consumerId ? { ...c, status } : c
      ),
    })),

  setProducerStatus: (producerId, status) =>
    set((s) => ({
      producers: s.producers.map((p) =>
        p.id === producerId ? { ...p, status } : p
      ),
    })),

  addMessage: (msg) =>
    set((s) => {
      const newMsg: KafkaMessage = {
        ...msg,
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        timestamp: Date.now(),
      };
      return {
        messages: [...s.messages, newMsg],
        producers: s.producers.map((p) =>
          p.id === "producer-1" ? { ...p, messagesSent: p.messagesSent + 1 } : p
        ),
      };
    }),

  updateMessageStatus: (msgId, status) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === msgId ? { ...m, status } : m
      ),
    })),

  reassignPartitions: (consumerId, partitionIds) =>
    set((s) => ({
      consumers: s.consumers.map((c) =>
        c.id === consumerId
          ? { ...c, assignedPartitions: partitionIds }
          : c
      ),
    })),

  electNewLeader: (partitionId, newLeaderId) =>
    set((s) => ({
      partitions: s.partitions.map((p) =>
        p.id === partitionId ? { ...p, leaderId: newLeaderId } : p
      ),
      brokers: s.brokers.map((b) => {
        if (b.id === newLeaderId) {
          return { ...b, isLeaderOf: [...b.isLeaderOf, partitionId], status: "leader" };
        }
        if (b.isLeaderOf.includes(partitionId)) {
          return {
            ...b,
            isLeaderOf: b.isLeaderOf.filter((id) => id !== partitionId),
            status: b.status === "leader" ? "active" : b.status,
          };
        }
        return b;
      }),
    })),

  setHighlight: (component) => set({ highlightedComponent: component }),
  selectPartition: (id) => set({ selectedPartition: id }),
  selectBroker: (id) => set({ selectedBroker: id }),
}));
