"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { GLOSSARY_TERMS } from "@/utils/scenarios";

export default function GlossaryPage() {
  const [search, setSearch] = useState("");

  const filtered = GLOSSARY_TERMS.filter(
    (t) =>
      t.term.toLowerCase().includes(search.toLowerCase()) ||
      t.definition.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 flex items-center px-4 border-b border-panel-border bg-panel/80">
          <h1 className="font-bold text-white">📖 Kafka Glossary</h1>
          <p className="text-xs text-gray-500 ml-3">{GLOSSARY_TERMS.length} terms</p>
        </div>

        <div className="p-4 border-b border-panel-border bg-panel">
          <input
            type="text"
            placeholder="🔍 Search terms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 rounded-xl bg-panel-dark border border-panel-border text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto grid gap-2.5">
            {filtered.map((term, i) => (
              <motion.div
                key={term.term}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-xl border border-panel-border bg-panel p-4 card-hover"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30"
                  >
                    {term.term[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white text-sm mb-1">{term.term}</div>
                    <div className="text-sm text-gray-400 leading-relaxed">{term.definition}</div>
                  </div>
                </div>
              </motion.div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                <div className="text-4xl mb-3">🔍</div>
                <div>No terms found for &quot;{search}&quot;</div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
