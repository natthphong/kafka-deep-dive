import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Kafka Design System
        producer: {
          DEFAULT: "#3B82F6",
          light: "#60A5FA",
          dark: "#1D4ED8",
          glow: "rgba(59,130,246,0.3)",
        },
        consumer: {
          DEFAULT: "#22C55E",
          light: "#4ADE80",
          dark: "#15803D",
          glow: "rgba(34,197,94,0.3)",
        },
        broker: {
          DEFAULT: "#A855F7",
          light: "#C084FC",
          dark: "#7E22CE",
          glow: "rgba(168,85,247,0.3)",
        },
        leader: {
          DEFAULT: "#EAB308",
          light: "#FDE047",
          dark: "#A16207",
          glow: "rgba(234,179,8,0.3)",
        },
        follower: {
          DEFAULT: "#6B7280",
          light: "#9CA3AF",
          dark: "#374151",
        },
        danger: {
          DEFAULT: "#EF4444",
          light: "#F87171",
          dark: "#B91C1C",
          glow: "rgba(239,68,68,0.3)",
        },
        rebalance: {
          DEFAULT: "#F97316",
          light: "#FB923C",
          dark: "#C2410C",
          glow: "rgba(249,115,22,0.3)",
        },
        msk: {
          DEFAULT: "#FF9900",
          light: "#FFB84D",
          dark: "#CC7A00",
          glow: "rgba(255,153,0,0.3)",
        },
        panel: {
          dark: "#0A0A0F",
          DEFAULT: "#111116",
          light: "#1A1A24",
          border: "#1E1E2E",
          hover: "#252535",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "flow-right": "flowRight 1.5s ease-in-out infinite",
        "flow-down": "flowDown 1.5s ease-in-out infinite",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
        "shake": "shake 0.5s ease-in-out",
        "bounce-in": "bounceIn 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97)",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-in-right": "slideInRight 0.4s ease-out",
      },
      keyframes: {
        flowRight: {
          "0%": { transform: "translateX(-100%)", opacity: "0" },
          "50%": { opacity: "1" },
          "100%": { transform: "translateX(100%)", opacity: "0" },
        },
        flowDown: {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "50%": { opacity: "1" },
          "100%": { transform: "translateY(100%)", opacity: "0" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 5px currentColor" },
          "50%": { boxShadow: "0 0 20px currentColor, 0 0 40px currentColor" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "10%, 30%, 50%, 70%, 90%": { transform: "translateX(-4px)" },
          "20%, 40%, 60%, 80%": { transform: "translateX(4px)" },
        },
        bounceIn: {
          "0%": { transform: "scale(0.3)", opacity: "0" },
          "50%": { transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideInRight: {
          "0%": { transform: "translateX(20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        "kafka-gradient": "linear-gradient(135deg, #0A0A0F 0%, #111116 50%, #0D0D1A 100%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
