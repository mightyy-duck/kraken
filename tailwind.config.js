import { heroui } from "@heroui/theme";

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      boxShadow: {
        // Your existing horizontal shadows
        "r-sm":
        "3px 2px 3px 0px rgba(0, 0, 0, 0.2)",
          // "2px 0 3px 0 rgba(0, 0, 0, 0.2), 1px 0 2px -1px rgba(0, 0, 0, 0.1)",
        "l-sm":
          "-2px 0 3px 0 rgba(0, 0, 0, 0.2), -1px 0 2px -1px rgba(0, 0, 0, 0.1)",

        // New vertical shadows
        "b-sm":
          "0 2px 3px 0 rgba(0, 0, 0, 0.2), 0 1px 2px -1px rgba(0, 0, 0, 0.1)",
        "t-sm":
          "0 -2px 3px 0 rgba(0, 0, 0, 0.2), 0 -1px 2px -1px rgba(0, 0, 0, 0.1)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
        pixelify: ["var(--font-pixelify)"],
      },
      keyframes: {
        heartRate: {
          "0%": { transform: "translateX(0%)" },
          "40%, 100%": { transform: "translateX(100%)" },
        },
        heartRateFade: {
          "0%": { transform: "translateX(-100%)" },
          "40%, 100%": { transform: "translateX(100%)" },
        },
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};

module.exports = config;
