import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: "#2878D0",
        navy: "#18345B",
        canvas: "#F5F8FC",
        ice: "#E5F1FF",
        mutedblue: "#7796BA",
        warn: "#E99A43",
        ink: "#243247",
        subink: "#6B7B90",
        line: "#E1E8F0"
      }
    }
  },
  plugins: []
};
export default config;