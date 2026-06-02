/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#E11D48",
          dark: "#BE123C",
          light: "#FB7185",
          muted: "#FFF1F2",
          glow: "#FECDD3",
        },
        surface: {
          DEFAULT: "#FFF5F7",
          warm: "#FFFBEB",
        },
        card: "#FFFFFF",
        border: "#FECDD3",
        ink: {
          DEFAULT: "#0F172A",
          muted: "#64748B",
        },
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(225, 29, 72, 0.12), 0 2px 8px rgba(15, 23, 42, 0.06)",
        segment: "0 2px 8px rgba(225, 29, 72, 0.15)",
        glow: "0 0 0 1px rgba(251, 113, 133, 0.3), 0 8px 24px rgba(225, 29, 72, 0.2)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #FB7185 0%, #E11D48 50%, #BE123C 100%)",
        "page-gradient": "linear-gradient(160deg, #FFF5F7 0%, #FFFBEB 45%, #F0FDFA 100%)",
        "card-highlight": "linear-gradient(135deg, #FB7185 0%, #E11D48 100%)",
      },
    },
  },
  plugins: [],
};
