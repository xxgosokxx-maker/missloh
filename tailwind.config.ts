import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        ink: {
          50: "#f8f7f5",
          100: "#efede8",
          200: "#e1ded6",
          300: "#c5c0b4",
          400: "#928b7c",
          500: "#6c6558",
          600: "#514b41",
          700: "#3a362e",
          800: "#24211c",
          900: "#16140f",
        },
        brand: {
          50: "#fff4f1",
          100: "#ffe5dd",
          200: "#ffcbb9",
          300: "#ffa588",
          400: "#ff7a52",
          500: "#f85a2c",
          600: "#cc3a12",
          700: "#a82c0d",
          800: "#872410",
          900: "#701f0e",
        },
        accent: {
          50: "#fefbea",
          100: "#fbf3c3",
          200: "#f8e489",
          300: "#f4cf4b",
          400: "#efbb24",
          500: "#d89c14",
          600: "#bc770f",
          700: "#965510",
          800: "#7b4314",
          900: "#683816",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgb(22 20 15 / 0.04), 0 4px 16px -8px rgb(22 20 15 / 0.10)",
        lift: "0 16px 48px -20px rgb(22 20 15 / 0.24)",
        glow: "0 10px 30px -14px rgb(248 90 44 / 0.45)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      backgroundImage: {
        paper:
          "radial-gradient(ellipse at top, rgb(255 244 241 / 0.55), transparent 60%), radial-gradient(ellipse at bottom right, rgb(254 251 234 / 0.5), transparent 55%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
