"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { QUIZ_QUESTIONS } from "@/utils/scenarios";

export default function QuizPage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUIZ_QUESTIONS.length).fill(null));
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[current];
  const isAnswered = answers[current] !== null;
  const isCorrect = answers[current] === q.correct;
  const score = answers.filter((a, i) => a === QUIZ_QUESTIONS[i].correct).length;

  function handleSelect(idx: number) {
    if (isAnswered) return;
    const newAnswers = [...answers];
    newAnswers[current] = idx;
    setAnswers(newAnswers);
    setSelected(idx);
    setShowResult(true);
  }

  function handleNext() {
    if (current < QUIZ_QUESTIONS.length - 1) {
      setCurrent(current + 1);
      setSelected(answers[current + 1]);
      setShowResult(answers[current + 1] !== null);
    } else {
      setFinished(true);
    }
  }

  function handleReset() {
    setCurrent(0);
    setSelected(null);
    setAnswers(Array(QUIZ_QUESTIONS.length).fill(null));
    setShowResult(false);
    setFinished(false);
  }

  const progress = ((current + 1) / QUIZ_QUESTIONS.length) * 100;

  if (finished) {
    const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    const grade = percentage >= 80 ? "🏆 Expert" : percentage >= 60 ? "📚 Intermediate" : "🌱 Beginner";
    return (
      <div className="flex h-screen bg-panel-dark overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full mx-4"
          >
            <div className="rounded-2xl border border-panel-border bg-panel p-8 text-center">
              <div className="text-6xl mb-4">{percentage >= 80 ? "🏆" : percentage >= 60 ? "👍" : "📖"}</div>
              <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
              <div className="text-4xl font-bold kafka-gradient-text mb-1">{score}/{QUIZ_QUESTIONS.length}</div>
              <div className="text-lg text-gray-400 mb-2">{percentage}% correct</div>
              <div className="text-xl font-semibold mb-6" style={{ color: percentage >= 80 ? "#22C55E" : percentage >= 60 ? "#3B82F6" : "#F97316" }}>
                {grade}
              </div>

              {/* Score breakdown */}
              <div className="grid grid-cols-5 gap-1.5 mb-6">
                {QUIZ_QUESTIONS.map((q, i) => (
                  <div
                    key={i}
                    className="h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{
                      background: answers[i] === q.correct ? "#22C55E20" : "#EF444420",
                      border: `1px solid ${answers[i] === q.correct ? "#22C55E40" : "#EF444440"}`,
                      color: answers[i] === q.correct ? "#22C55E" : "#EF4444",
                    }}
                  >
                    {answers[i] === q.correct ? "✓" : "✗"}
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleReset}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #3B82F6, #A855F7)" }}
                >
                  🔄 Try Again
                </button>
                <a
                  href="/glossary"
                  className="flex-1 py-2.5 rounded-xl font-semibold text-gray-300 border border-panel-border text-center"
                >
                  📖 Glossary
                </a>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-panel-dark overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 flex items-center px-4 border-b border-panel-border bg-panel/80 gap-4">
          <h1 className="font-bold text-white">🧠 Kafka Knowledge Quiz</h1>
          <div className="ml-auto flex items-center gap-3 text-sm text-gray-400">
            <span>{current + 1} / {QUIZ_QUESTIONS.length}</span>
            <span className="text-green-400 font-semibold">{score} correct</span>
          </div>
        </div>

        {/* Progress */}
        <div className="h-1 bg-panel-border">
          <motion.div
            className="h-full"
            style={{ background: "linear-gradient(90deg, #3B82F6, #A855F7)" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Question navigation */}
        <div className="flex gap-1.5 p-3 border-b border-panel-border overflow-x-auto">
          {QUIZ_QUESTIONS.map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrent(i); setSelected(answers[i]); setShowResult(answers[i] !== null); }}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all"
              style={{
                background: i === current ? "#A855F7" : answers[i] !== null ? (answers[i] === QUIZ_QUESTIONS[i].correct ? "#22C55E20" : "#EF444420") : "#1E1E2E",
                color: i === current ? "white" : answers[i] !== null ? (answers[i] === QUIZ_QUESTIONS[i].correct ? "#22C55E" : "#EF4444") : "#6B7280",
                border: `1px solid ${i === current ? "#A855F7" : "transparent"}`,
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex items-start justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="max-w-2xl w-full space-y-4"
            >
              {/* Topic badge */}
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 font-medium">
                  {q.topic}
                </span>
              </div>

              {/* Question */}
              <div className="rounded-2xl border border-panel-border bg-panel p-5">
                <h2 className="text-lg font-semibold text-white leading-snug">{q.question}</h2>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {q.options.map((opt, idx) => {
                  const isSelected = selected === idx;
                  const isRight = isAnswered && idx === q.correct;
                  const isWrong = isAnswered && isSelected && idx !== q.correct;

                  return (
                    <motion.button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      disabled={isAnswered}
                      whileHover={!isAnswered ? { scale: 1.01 } : {}}
                      whileTap={!isAnswered ? { scale: 0.99 } : {}}
                      className="w-full text-left rounded-xl border-2 p-4 text-sm transition-all"
                      style={{
                        borderColor: isRight ? "#22C55E" : isWrong ? "#EF4444" : isSelected ? "#A855F7" : "#1E1E2E",
                        background: isRight ? "#22C55E10" : isWrong ? "#EF444410" : isSelected ? "#A855F710" : "#111116",
                        color: isRight ? "#22C55E" : isWrong ? "#EF4444" : "#D1D5DB",
                        cursor: isAnswered ? "default" : "pointer",
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                          style={{
                            background: isRight ? "#22C55E20" : isWrong ? "#EF444420" : "#1E1E2E",
                          }}
                        >
                          {isRight ? "✓" : isWrong ? "✗" : String.fromCharCode(65 + idx)}
                        </span>
                        {opt}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {showResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border p-4 text-sm"
                    style={{
                      borderColor: isCorrect ? "#22C55E40" : "#EF444440",
                      background: isCorrect ? "#22C55E08" : "#EF444408",
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{isCorrect ? "✅" : "❌"}</span>
                      <span className="font-semibold" style={{ color: isCorrect ? "#22C55E" : "#EF4444" }}>
                        {isCorrect ? "Correct!" : "Not quite."}
                      </span>
                    </div>
                    <p className="text-gray-300">{q.explanation}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Next button */}
              {isAnswered && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <button
                    onClick={handleNext}
                    className="w-full py-3 rounded-xl font-semibold text-white"
                    style={{ background: "linear-gradient(135deg, #3B82F6, #A855F7)" }}
                  >
                    {current < QUIZ_QUESTIONS.length - 1 ? "Next Question →" : "See Results 🏆"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
