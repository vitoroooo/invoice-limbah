/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        jet: "#050505",
        shield: "#141618",
        graphite: "#2A2D2F",
        steel: "#4F4C4C",
        silver: "#E2E2E2",
        platinum: "#B7B5B2",
        manggala: "#B90101",
        "deep-red": "#750B04",
        gold: "#D8AA22",
        victory: "#1F8A3B",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        elev: "0 1px 2px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.4)",
        glow: "0 0 0 1px rgba(216,170,34,0.25), 0 8px 32px rgba(185,1,1,0.15)",
      },
    },
  },
  plugins: [],
};
