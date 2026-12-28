// frontend/tailwind.config.js

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        background: "#0B0F17",
        sidebar: "#111723",
        surface: "#171F2E",
        border: "#263044",
        accent: "#818CF8",
        button: {
          DEFAULT: "#4F46E5",
          hover: "#4338CA",
        },
        "text-primary": "#E8ECF4",
        "text-secondary": "#9AA6BD",
        success: "#34D399",
        warning: "#FBBF24",
        error: "#F87171",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in-up": "fadeInUp 0.25s ease-out forwards",
      },
    },
  },
  plugins: [],
};
