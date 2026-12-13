import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#142B43", deep: "#0E1E30" },
        gold: { DEFAULT: "#B99A62", deep: "#8C7344", ink: "#7C663C" },
        canvas: "#F7F7F4",
        ink: "#252B31",
        mute: "#5E676F",
        line: "#E6E8E9",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-manrope)", "ui-sans-serif", "system-ui"],
      },
      maxWidth: { page: "76rem" },
      boxShadow: { card: "0 20px 50px -36px rgba(20,43,67,0.45)" },
    },
  },
  plugins: [],
};

export default config;
