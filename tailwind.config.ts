import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0a0a0d",
          900: "#0a0a0d",
          800: "#121218",
          700: "#1a1a22",
          600: "#23232d",
          line: "#2a2a35",
        },
        paper: {
          DEFAULT: "#f7f5f0",
          dim: "#c9c6bd",
          muted: "#8f8d96",
        },
        rose: {
          DEFAULT: "#ff4560",
          soft: "#ff6b81",
          deep: "#e0263f",
        },
        gold: {
          DEFAULT: "#ffb020",
          soft: "#ffd166",
        },
        violet: {
          DEFAULT: "#8b5cf6",
          soft: "#a78bfa",
        },
      },
      fontFamily: {
        sans: [
          "Pretendard",
          "Apple SD Gothic Neo",
          "Noto Sans KR",
          "Malgun Gothic",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      maxWidth: {
        shell: "480px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease both",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
