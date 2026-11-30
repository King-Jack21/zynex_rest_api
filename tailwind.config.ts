import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./config/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0A0A0A",
        paper: "#FFFFFF",
        canvas: "#FAFAFA",
        muted: "#666666",
        line: "#E5E5E5",
        brand: {
          DEFAULT: "#0055FF",
          soft: "#EFF4FF",
          dark: "#003FBD",
        },
        accent: {
          yellow: "#FFD700",
          purple: "#A855F7",
        },
        danger: "#FF3B30",
        success: "#00C853",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "ui-sans-serif", "system-ui", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        "neo-sm": "2px 2px 0 0 #0A0A0A",
        neo: "4px 4px 0 0 #0A0A0A",
        "neo-lg": "8px 8px 0 0 #0A0A0A",
        "neo-yellow": "4px 4px 0 0 #FFD700",
        "neo-purple": "6px 6px 0 0 #A855F7",
        "neo-blue": "4px 4px 0 0 #0055FF",
        "neo-white": "4px 4px 0 0 #FFFFFF",
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "4px",
        md: "6px",
      },
      maxWidth: {
        shell: "80rem",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        "fade-up": "fade-up 0.5s ease-out both",
      },
      transitionTimingFunction: {
        neo: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
