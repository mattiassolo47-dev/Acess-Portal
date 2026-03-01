import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "hsl(var(--ink) / <alpha-value>)",
        mist: "hsl(var(--mist) / <alpha-value>)",
        line: "hsl(var(--line) / <alpha-value>)",
        card: "hsl(var(--card) / <alpha-value>)",
        accent: "hsl(var(--accent) / <alpha-value>)",
        "accent-hover": "hsl(var(--accent-hover) / <alpha-value>)",
        glow: "hsl(var(--glow) / <alpha-value>)",
        sand: "hsl(var(--sand) / <alpha-value>)",
        elevated: "hsl(var(--surface-elevated) / <alpha-value>)",
        "text-secondary": "hsl(var(--text-secondary) / <alpha-value>)",
        "text-tertiary": "hsl(var(--text-tertiary) / <alpha-value>)"
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 24px 80px rgba(0,0,0,0.4)",
        "card-hover": "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 32px 100px rgba(0,0,0,0.5)",
        glow: "0 0 0 3px hsla(0,0%,75%,0.25)"
      },
      transitionDuration: {
        DEFAULT: "150ms"
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Segoe UI", "sans-serif"],
        display: ['"Newsreader"', "Iowan Old Style", "Palatino Linotype", "serif"]
      }
    }
  },
  plugins: []
};

export default config;
