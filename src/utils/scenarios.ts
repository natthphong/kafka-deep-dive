export interface ScenarioStep {
  title: string;
  description: string;
  highlight?: string;
  eventType: "info" | "warning" | "error" | "success" | "rebalance";
}

export interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  steps: ScenarioStep[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "normal-flow",
    title: "Normal Flow",
    subtitle: "Producer → Kafka → Consumer",
    icon: "▶",
    color: "#22C55E",
    steps: [
      { title: "Producer ready", description: "Payment Service producer is connected to Kafka cluster with acks=all.", highlight: "producer-1", eventType: "info" },
      { title: "Sending messages", description: "Producer sends 6 payment events. Kafka partitioner assigns messages to partitions by key hash.", highlight: "producer-1", eventType: "success" },
      { title: "Message written to P0", description: "payment-created (key: user-1) → Partition 0, offset 0. Leader Broker-1 receives and replicates.", highlight: "p0", eventType: "success" },
      { title: "Message written to P1", description: "payment-paid (key: user-2) → Partition 1, offset 0. Leader Broker-2 receives and replicates.", highlight: "p1", eventType: "success" },
      { title: "Message written to P2", description: "payment-failed (key: user-3) → Partition 2, offset 0. Leader Broker-3 receives and replicates.", highlight: "p2", eventType: "success" },
      { title: "Replication complete", description: "All followers sync data. ISR (In-Sync Replicas) = [Broker-1, Broker-2, Broker-3]. Ack sent to producer.", highlight: "broker-1", eventType: "success" },
      { title: "Consumer Group reads", description: "consumer-group-a: Pod-1 reads P0, Pod-2 reads P1, Pod-3 reads P2 simultaneously.", highlight: "consumer-1", eventType: "info" },
      { title: "Offsets committed", description: "All consumers commit offsets. P0→offset:1, P1→offset:1, P2→offset:1. Flow complete!", highlight: "consumer-group-a", eventType: "success" },
    ],
  },
  {
    id: "pod-down",
    title: "Consumer Pod Down",
    subtitle: "Rebalance & Partition Reassignment",
    icon: "⚠",
    color: "#F97316",
    steps: [
      { title: "Normal operation", description: "3 consumer pods each consuming 1 partition. System healthy.", highlight: "consumer-group-a", eventType: "info" },
      { title: "Pod-2 crashes!", description: "consumer-pod-2 stops responding. Group Coordinator detects heartbeat timeout after session.timeout.ms.", highlight: "consumer-2", eventType: "error" },
      { title: "Rebalance triggered", description: "Consumer Group enters REBALANCING state. All consumers stop consuming during rebalance.", highlight: "consumer-group-a", eventType: "rebalance" },
      { title: "Partition reassignment", description: "P1 (orphaned by Pod-2) is reassigned to Pod-1. Pod-1 now consumes P0 + P1.", highlight: "consumer-1", eventType: "rebalance" },
      { title: "Resume from committed offset", description: "Pod-1 reads P1 from last committed offset. Some messages may be re-processed (at-least-once).", highlight: "p1", eventType: "warning" },
      { title: "System stabilized", description: "Pod-1 handles P0+P1, Pod-3 handles P2. Consumer lag begins decreasing.", highlight: "consumer-group-a", eventType: "success" },
    ],
  },
  {
    id: "broker-down",
    title: "Broker Leader Down",
    subtitle: "Leader Election via ISR",
    icon: "💀",
    color: "#EF4444",
    steps: [
      { title: "Normal replication", description: "Broker-1 is leader of P0. Broker-2 and Broker-3 are followers. ISR=[1,2,3].", highlight: "broker-1", eventType: "info" },
      { title: "Broker-1 fails!", description: "Broker-1 goes offline (hardware failure). Controller detects via ZooKeeper/KRaft.", highlight: "broker-1", eventType: "error" },
      { title: "Leader election begins", description: "Kafka Controller selects new leader from ISR. Broker-2 is first in ISR list.", highlight: "p0", eventType: "rebalance" },
      { title: "Broker-2 elected leader", description: "Broker-2 becomes new leader of P0. ISR=[2,3]. Producer/Consumer metadata updated.", highlight: "broker-2", eventType: "success" },
      { title: "Producer reconnects", description: "Producer fetches new metadata. Begins writing to Broker-2 (new leader of P0).", highlight: "producer-1", eventType: "success" },
      { title: "System operational", description: "System continues with 2 brokers. Replication factor reduced. Alert: replace Broker-1!", highlight: "broker-2", eventType: "warning" },
    ],
  },
  {
    id: "cluster-down",
    title: "Kafka Cluster Down",
    subtitle: "Full Outage & Recovery",
    icon: "🔴",
    color: "#EF4444",
    steps: [
      { title: "All brokers down", description: "Network partition or datacenter failure. All 3 brokers unreachable.", highlight: "cluster", eventType: "error" },
      { title: "Producer retrying", description: "Producer cannot connect. Begins retrying with exponential backoff. Messages buffered in memory.", highlight: "producer-1", eventType: "warning" },
      { title: "Consumer disconnected", description: "All consumers lose connection. Poll loop fails. Application enters degraded mode.", highlight: "consumer-group-a", eventType: "error" },
      { title: "Application degraded", description: "Circuit breaker opens. Fallback behavior activated. Alerts fired to on-call team.", highlight: "app", eventType: "error" },
      { title: "Brokers recovering", description: "Brokers restart. Leader elections happen. ISR rebuilt. Storage intact if disk not damaged.", highlight: "cluster", eventType: "rebalance" },
      { title: "System restored", description: "Producers reconnect and flush buffered messages. Consumers resume from committed offsets.", highlight: "cluster", eventType: "success" },
    ],
  },
  {
    id: "msk-multiaz",
    title: "MSK Multi-AZ Failure",
    subtitle: "Availability Zone Outage",
    icon: "☁",
    color: "#FF9900",
    steps: [
      { title: "MSK Multi-AZ setup", description: "MSK cluster spans AZ-A, AZ-B, AZ-C. Brokers distributed across AZs for HA.", highlight: "msk", eventType: "info" },
      { title: "AZ-A goes down", description: "Availability Zone A experiences outage. Broker-1 (in AZ-A) becomes unreachable.", highlight: "broker-1", eventType: "error" },
      { title: "MSK detects failure", description: "MSK automatically detects broker failure. Controller in AZ-B initiates leader election.", highlight: "msk", eventType: "rebalance" },
      { title: "Leaders re-elected", description: "Partitions led by AZ-A brokers are re-elected to AZ-B/AZ-C brokers. Metadata updated.", highlight: "broker-2", eventType: "success" },
      { title: "Traffic rerouted", description: "Producers and consumers automatically reconnect to healthy brokers. MSK handles DNS/bootstrap.", highlight: "msk", eventType: "success" },
      { title: "AZ-A restored", description: "AZ-A comes back. Broker-1 rejoins as follower, syncs data, eventually rejoins ISR.", highlight: "broker-1", eventType: "success" },
    ],
  },
];

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  topic: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What happens when a consumer pod crashes before committing its offset?",
    options: [
      "Messages are lost permanently",
      "The consumer group rebalances and another consumer re-reads from the last committed offset",
      "Kafka automatically commits the offset on behalf of the crashed pod",
      "The partition becomes unavailable",
    ],
    correct: 1,
    explanation: "When a consumer crashes without committing, Kafka's consumer group coordinator detects the heartbeat timeout, triggers a rebalance, and assigns the partition to another consumer which reads from the last committed offset — enabling at-least-once delivery.",
    topic: "Consumer Group",
  },
  {
    id: 2,
    question: "Which delivery semantic ensures a message is processed exactly once?",
    options: ["at-most-once", "at-least-once", "exactly-once", "best-effort"],
    correct: 2,
    explanation: "Exactly-once semantics (EOS) in Kafka uses idempotent producers + transactional APIs. It prevents both duplicate writes and re-reads after consumer restarts.",
    topic: "Delivery Semantics",
  },
  {
    id: 3,
    question: "If a topic has 3 partitions and a consumer group has 5 consumers, what happens?",
    options: [
      "All 5 consumers share all 3 partitions",
      "2 consumers will be idle (no partition assigned)",
      "Kafka creates 2 more partitions automatically",
      "The extra consumers become producers",
    ],
    correct: 1,
    explanation: "In Kafka, each partition can only be consumed by ONE consumer within a group at a time. With 3 partitions and 5 consumers, 3 consumers get 1 partition each, and 2 consumers remain idle.",
    topic: "Consumer Group",
  },
  {
    id: 4,
    question: "What does ISR (In-Sync Replicas) mean?",
    options: [
      "Replicas that are ahead of the leader",
      "Replicas that have caught up with the leader's log within replica.lag.time.max.ms",
      "Replicas that are on the same broker as the leader",
      "Replicas that are read-only",
    ],
    correct: 1,
    explanation: "ISR contains the leader plus all follower replicas that have kept up with the leader within the allowed lag time (replica.lag.time.max.ms). Only ISR members can be elected as leader.",
    topic: "Replication",
  },
  {
    id: 5,
    question: "With acks=all and min.insync.replicas=2, what happens when only 1 broker is alive?",
    options: [
      "Producer writes succeed with reduced durability",
      "Producer receives a warning but message is written",
      "Producer receives NotEnoughReplicasException and write fails",
      "Kafka buffers the message until more brokers come online",
    ],
    correct: 2,
    explanation: "With acks=all + min.insync.replicas=2, Kafka requires at least 2 ISR replicas to acknowledge. If only 1 broker is alive, this requirement cannot be met and the producer gets NotEnoughReplicasException.",
    topic: "Producer",
  },
  {
    id: 6,
    question: "What is a Kafka offset?",
    options: [
      "The number of messages a consumer has read",
      "The unique sequential ID of a message within a partition",
      "The time delay between producer and consumer",
      "The position of a partition on a broker",
    ],
    correct: 1,
    explanation: "An offset is a unique, sequential, immutable integer that identifies each message within a partition. Offsets start at 0 and increase by 1 for each new message. They are per-partition, not global.",
    topic: "Offset",
  },
  {
    id: 7,
    question: "Which component is responsible for leader election in KRaft mode (without ZooKeeper)?",
    options: ["Group Coordinator", "KRaft Controller Quorum", "Broker Manager", "Partition Allocator"],
    correct: 1,
    explanation: "In KRaft mode (Kafka 3.3+), the KRaft Controller Quorum (using Raft consensus protocol) handles leader elections and metadata management — replacing ZooKeeper entirely.",
    topic: "Architecture",
  },
  {
    id: 8,
    question: "If producer uses acks=0, what is the trade-off?",
    options: [
      "Maximum durability, slowest throughput",
      "No acknowledgement — highest throughput but messages may be lost",
      "Only leader acknowledges — balanced durability",
      "All replicas must acknowledge — slowest but safest",
    ],
    correct: 1,
    explanation: "acks=0 means the producer fires and forgets — no acknowledgement is waited for. This gives the highest throughput but zero durability guarantee. Messages can be silently lost.",
    topic: "Producer",
  },
  {
    id: 9,
    question: "In Amazon MSK, what does 'Multi-AZ' deployment provide?",
    options: [
      "Lower cost by sharing resources across AZs",
      "High availability by spreading brokers across multiple Availability Zones",
      "Automatic data replication to another AWS Region",
      "Unlimited storage with automatic scaling",
    ],
    correct: 1,
    explanation: "Multi-AZ MSK deploys brokers across 2-3 Availability Zones. If one AZ fails, Kafka continues operating because leaders are elected from brokers in healthy AZs — providing high availability.",
    topic: "Amazon MSK",
  },
  {
    id: 10,
    question: "What is consumer lag?",
    options: [
      "The time it takes a consumer to start up",
      "The difference between the latest offset and consumer's committed offset",
      "The network latency between consumer and broker",
      "The number of inactive consumers in a group",
    ],
    correct: 1,
    explanation: "Consumer lag = (latest offset in partition) - (consumer's committed offset). It measures how far behind a consumer is. High lag means the consumer is not keeping up with the producer rate.",
    topic: "Consumer Group",
  },
];

export const GLOSSARY_TERMS = [
  { term: "Broker", definition: "A Kafka server that stores messages and serves clients. A cluster has multiple brokers." },
  { term: "Topic", definition: "A named feed/category of messages. Producers write to topics, consumers read from topics." },
  { term: "Partition", definition: "An ordered, immutable log of messages within a topic. Topics are split into partitions for parallelism and scalability." },
  { term: "Offset", definition: "A unique sequential ID for each message within a partition. Consumers track their position using offsets." },
  { term: "Producer", definition: "A client application that publishes (writes) messages to Kafka topics." },
  { term: "Consumer", definition: "A client application that subscribes to (reads) messages from Kafka topics." },
  { term: "Consumer Group", definition: "A logical group of consumers that collectively consume a topic. Each partition is assigned to exactly one consumer in the group." },
  { term: "Leader", definition: "The primary broker replica responsible for all reads/writes for a given partition." },
  { term: "Follower", definition: "A replica that passively replicates data from the leader. Takes over as leader if the current leader fails." },
  { term: "ISR", definition: "In-Sync Replicas — replicas that have fully caught up with the leader. Only ISR members can be elected as leader." },
  { term: "Replication Factor", definition: "The number of copies of a partition's data across brokers. Higher RF = more fault tolerance." },
  { term: "acks", definition: "Producer configuration for acknowledgement: 0=none, 1=leader only, all=all ISR replicas." },
  { term: "Rebalance", definition: "The process of redistributing partition assignments among consumers in a group when membership changes." },
  { term: "Consumer Lag", definition: "How far behind a consumer is — the difference between latest offset and committed offset." },
  { term: "Commit Offset", definition: "The act of a consumer recording its current read position, enabling resumption after restart." },
  { term: "ZooKeeper", definition: "External service historically used by Kafka for cluster coordination, leader election, and metadata storage." },
  { term: "KRaft", definition: "Kafka Raft — built-in consensus mechanism replacing ZooKeeper (Kafka 3.3+)." },
  { term: "min.insync.replicas", definition: "Minimum number of ISR replicas required for a write to succeed when acks=all." },
  { term: "Partition Key", definition: "A value used to determine which partition a message goes to. Same key always maps to same partition." },
  { term: "At-least-once", definition: "Delivery guarantee ensuring messages are never lost but may be duplicated (consumer re-reads on restart)." },
  { term: "Exactly-once", definition: "Delivery guarantee ensuring messages are processed precisely once using idempotent producers and transactions." },
  { term: "Amazon MSK", definition: "Amazon Managed Streaming for Apache Kafka — fully managed Kafka service on AWS." },
  { term: "Bootstrap Server", definition: "The initial Kafka brokers a client connects to in order to discover the full cluster topology." },
  { term: "Log Compaction", definition: "Kafka's mechanism to retain only the latest value per key, removing older values to save space." },
  { term: "Retention", definition: "How long Kafka stores messages before deletion. Configurable by time (retention.ms) or size (retention.bytes)." },
];
