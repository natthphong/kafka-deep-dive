"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: "🏠" },
  { href: "/simulate", label: "Simulator", icon: "⚙️", badge: "interactive" },
  { href: "/topic-partition", label: "Topics & Partitions", icon: "📂" },
  { href: "/offset", label: "Offset Explorer", icon: "🎯" },
  { href: "/replication", label: "Replication", icon: "🔄" },
  { href: "/msk", label: "Amazon MSK", icon: "☁️" },
  { href: "/quiz", label: "Quiz", icon: "🧠" },
  { href: "/glossary", label: "Glossary", icon: "📖" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 60 : 220 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="flex-shrink-0 border-r border-panel-border bg-panel h-screen flex flex-col overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-panel-border">
        <div className="text-2xl flex-shrink-0">⚡</div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-w-0"
            >
              <div className="font-bold text-sm kafka-gradient-text whitespace-nowrap">Kafka Deep Dive</div>
              <div className="text-xs text-gray-500">Interactive Learning</div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          className="ml-auto text-gray-600 hover:text-gray-400 flex-shrink-0"
          onClick={() => setCollapsed(!collapsed)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {collapsed ? "→" : "←"}
        </motion.button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 space-y-0.5 overflow-hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className="flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg cursor-pointer transition-all relative group"
                style={{
                  background: isActive ? "rgba(168,85,247,0.15)" : "transparent",
                  borderLeft: isActive ? "2px solid #A855F7" : "2px solid transparent",
                }}
                whileHover={{ background: "rgba(168,85,247,0.08)" }}
                initial={{ background: "rgba(168,85,247,0)" }}
              >
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 flex-1 min-w-0"
                    >
                      <span
                        className="text-sm font-medium whitespace-nowrap truncate"
                        style={{ color: isActive ? "#C084FC" : "#9CA3AF" }}
                      >
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-medium">
                          {item.badge}
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tooltip when collapsed */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-panel-light border border-panel-border rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity">
                    {item.label}
                  </div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-3 border-t border-panel-border"
          >
            <div className="text-xs text-gray-600 text-center">
              Apache Kafka v3.7 · MSK 2024
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
