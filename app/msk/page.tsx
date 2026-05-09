"use client";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";

const MSK_FEATURES = [
  { icon: "🔧", title: "Fully Managed", desc: "AWS handles broker provisioning, patching, monitoring, and storage." },
  { icon: "🌐", title: "Multi-AZ HA", desc: "Brokers spread across 2–3 AZs. Survives single AZ failure." },
  { icon: "🔐", title: "Security", desc: "TLS encryption in transit, IAM authentication, SASL/SCRAM, VPC isolation." },
  { icon: "📊", title: "CloudWatch", desc: "Built-in metrics: UnderReplicatedPartitions, BytesIn/Out, ConsumerLag." },
  { icon: "⚡", title: "MSK Serverless", desc: "Auto-scaling capacity. Pay per use. No broker management." },
  { icon: "🔗", title: "MSK Connect", desc: "Managed Kafka Connect for data integration (S3, RDS, DynamoDB)." },
];

const FAILURE_SCENARIOS = [
  {
    scenario: "AZ Outage",
    color: "#EF4444",
    impact: "Brokers in downed AZ become unavailable",
    mitigation: "Leaders re-elected to healthy AZs. Continues if RF ≥ 2 and ISR met.",
    icon: "🏗️",
  },
  {
    scenario: "Broker Unhealthy",
    color: "#F97316",
    impact: "Single broker fails, partitions leader-less",
    mitigation: "MSK auto-detects, triggers leader election within seconds.",
    icon: "🖥️",
  },
  {
    scenario: "IAM Auth Failure",
    color: "#EAB308",
    impact: "Producer/consumer cannot authenticate",
    mitigation: "Check IAM policy, MSK resource policy, and VPC endpoint settings.",
    icon: "🔐",
  },
  {
    scenario: "Consumer Pod in EKS Down",
    color: "#A855F7",
    impact: "Partition orphaned, consumer group rebalances",
    mitigation: "Kubernetes restarts pod. Kafka rebalances group. Resume from committed offset.",
    icon: "☸️",
  },
  {
    scenario: "Network Issue (VPC)",
    color: "#6B7280",
    impact: "Client cannot reach MSK bootstrap servers",
    mitigation: "Check VPC security groups, subnet routing, MSK cluster security group inbound rules.",
    icon: "🌐",
  },
];

const MSK_VS_SELF = [
  { aspect: "Broker management", msk: "✅ Fully managed", self: "❌ Manual" },
  { aspect: "Patching", msk: "✅ Auto", self: "❌ Manual" },
  { aspect: "Monitoring", msk: "✅ CloudWatch built-in", self: "⚠️ Custom setup" },
  { aspect: "Multi-AZ HA", msk: "✅ Auto configured", self: "⚠️ Must configure" },
  { aspect: "Scaling", msk: "✅ Serverless auto / add brokers", self: "❌ Manual" },
  { aspect: "Cost", msk: "⚠️ Higher $/hr", self: "✅ Lower if managed well" },
  { aspect: "Customization", msk: "⚠️ Limited config options", self: "✅ Full control" },
  { aspect: "KRaft support", msk: "✅ Available", self: "✅ Available" },
];

export default function MSKPage() {
  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-grid">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="text-4xl">☁️</div>
            <div>
              <h1 className="text-2xl font-bold text-white">Amazon MSK</h1>
              <p className="text-gray-400 text-sm">Managed Streaming for Apache Kafka on AWS</p>
            </div>
            <div className="ml-auto px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: "#FF990020", color: "#FF9900", border: "1px solid #FF990040" }}>
              AWS Managed
            </div>
          </div>

          {/* MSK Architecture diagram */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">MSK Multi-AZ Architecture</h2>
            <div className="flex gap-4 flex-wrap justify-center">
              {/* Producer app */}
              <div className="flex flex-col items-center gap-2">
                <div className="px-3 py-3 rounded-xl border border-blue-500/40 bg-blue-500/10 text-center">
                  <div className="text-2xl">📦</div>
                  <div className="text-xs font-bold text-blue-400">Producer App</div>
                  <div className="text-xs text-gray-500">EKS / ECS / EC2</div>
                </div>
                <div className="text-xs text-gray-500">VPC</div>
              </div>

              <div className="flex items-center text-2xl text-gray-500 self-center">→</div>

              {/* VPC */}
              <div className="border-2 border-dashed border-orange-500/40 rounded-2xl p-3">
                <div className="text-xs text-orange-400 font-semibold text-center mb-3">MSK Cluster (Multi-AZ)</div>
                <div className="flex gap-2">
                  {[
                    { az: "AZ-A", broker: "Broker 1", leader: true, color: "#EAB308" },
                    { az: "AZ-B", broker: "Broker 2", leader: false, color: "#A855F7" },
                    { az: "AZ-C", broker: "Broker 3", leader: false, color: "#A855F7" },
                  ].map((b) => (
                    <div
                      key={b.az}
                      className="rounded-xl border-2 p-2.5 text-center w-24"
                      style={{ borderColor: `${b.color}60`, background: `${b.color}08` }}
                    >
                      <div className="text-xs text-gray-500 mb-1">{b.az}</div>
                      <div className="text-base">🖥️</div>
                      <div className="text-xs font-bold" style={{ color: b.color }}>{b.broker}</div>
                      <div className="text-xs text-gray-600">{b.leader ? "👑 Leader" : "📋 Follower"}</div>
                      <div className="mt-1.5 space-y-0.5">
                        {["P0","P1","P2"].map(p => (
                          <div key={p} className="text-xs font-mono bg-black/30 rounded px-1 text-gray-400">{p}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {/* MSK services row */}
                <div className="flex gap-2 mt-3 flex-wrap justify-center text-xs">
                  {["ZooKeeper / KRaft", "Auto Leader Election", "CloudWatch Metrics", "IAM Auth / TLS"].map(s => (
                    <div key={s} className="px-2 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400">{s}</div>
                  ))}
                </div>
              </div>

              <div className="flex items-center text-2xl text-gray-500 self-center">→</div>

              {/* Consumer app */}
              <div className="flex flex-col items-center gap-2">
                <div className="px-3 py-3 rounded-xl border border-green-500/40 bg-green-500/10 text-center">
                  <div className="text-2xl">📥</div>
                  <div className="text-xs font-bold text-green-400">Consumer App</div>
                  <div className="text-xs text-gray-500">EKS Pods</div>
                </div>
              </div>
            </div>
          </div>

          {/* MSK Features */}
          <div>
            <h2 className="text-xl font-bold text-white mb-3">Key MSK Features</h2>
            <div className="grid grid-cols-3 gap-3">
              {MSK_FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="rounded-xl border border-panel-border bg-panel p-3 card-hover"
                >
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <div className="font-semibold text-sm text-white mb-1">{f.title}</div>
                  <div className="text-xs text-gray-500">{f.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Failure scenarios */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">MSK Failure Scenarios</h2>
            <div className="space-y-3">
              {FAILURE_SCENARIOS.map((s) => (
                <div
                  key={s.scenario}
                  className="rounded-xl border p-3 text-sm"
                  style={{ borderColor: `${s.color}30`, background: `${s.color}06` }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{s.icon}</span>
                    <span className="font-semibold" style={{ color: s.color }}>{s.scenario}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-gray-500 mb-1">Impact:</div>
                      <div className="text-gray-300">{s.impact}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 mb-1">Mitigation:</div>
                      <div className="text-gray-300">{s.mitigation}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MSK vs Self-managed */}
          <div className="rounded-2xl border border-panel-border bg-panel p-5">
            <h2 className="font-semibold text-white mb-4">MSK vs Self-Managed Kafka</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-panel-border">
                    <th className="text-left text-gray-500 pb-2 pr-4">Aspect</th>
                    <th className="text-left text-orange-400 pb-2 pr-4">Amazon MSK</th>
                    <th className="text-left text-blue-400 pb-2">Self-Managed</th>
                  </tr>
                </thead>
                <tbody>
                  {MSK_VS_SELF.map((row) => (
                    <tr key={row.aspect} className="border-b border-panel-border/50">
                      <td className="py-2 pr-4 text-gray-400">{row.aspect}</td>
                      <td className="py-2 pr-4 text-gray-300">{row.msk}</td>
                      <td className="py-2 text-gray-300">{row.self}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
