import type { Config } from "tailwindcss";

// Brand colours and fonts live here. Change them once, the whole site updates.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#066926", // main dark green
          lime: "#6cc24a", // "MOMO" word + logo ring
          orange: "#dc4421", // labels, Sunday Special
          beige: "#f4eed5", // About + Menu background
          cream: "#f9f6e7", // Specialities + Gallery background
          card: "#fbfcf0", // cards
          ink: "#14301c", // dark text
        },
      },
      fontFamily: {
        display: ['"Baloo 2"', "system-ui", "sans-serif"],
        body: ["Mukta", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 10px rgba(6,105,38,0.08)",
        "card-hover": "0 14px 30px rgba(6,105,38,0.18)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "sheet-up": { from: { transform: "translateY(100%)" }, to: { transform: "none" } },
        "drawer-in": { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "none" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translate(-50%, 12px)" },
          to: { opacity: "1", transform: "translate(-50%, 0)" },
        },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        "fade-up": "fade-up .7s ease-out both",
        "spin-slow": "spin-slow 60s linear infinite",
        "sheet-up": "sheet-up .3s ease-out both",
        "drawer-in": "drawer-in .3s ease-out both",
        "toast-in": "toast-in .25s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
