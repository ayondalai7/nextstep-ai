/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif"
        ],
      },
      colors: {
        primary: {
          DEFAULT: "#4f46e5", // indigo
          purple: "#7c3aed",
          pink: "#ec4899",
        },
      },
      boxShadow: {
        premium: "0 8px 30px rgba(16, 24, 40, 0.6)",
      },
      backgroundSize: {
        "300%": "300% 300%",
      },
      keyframes: {
        gradientShift: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        orbPulse: {
          "0%": { transform: "scale(0.94)", opacity: "0.9" },
          "50%": { transform: "scale(1.08)", opacity: "0.55" },
          "100%": { transform: "scale(0.94)", opacity: "0.9" },
        },
        gradientX: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        typingDots: {
          "0%, 80%, 100%": { transform: "scale(0.8)", opacity: "0.4" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        gradientShift: "gradientShift 12s ease-in-out infinite",
        orbPulse: "orbPulse 2.4s infinite ease-in-out",
        gradientX: "gradientX 6s ease infinite",
        typingDots: "typingDots 1.5s infinite ease-in-out",
      },
    },
  },
  plugins: [],
};
