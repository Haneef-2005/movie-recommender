/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        marquee: {
          bg: "#12141C",
          panel: "#1B1E29",
          line: "#2A2E3D",
        },
        bulb: {
          DEFAULT: "#F2A93B",
          dim: "#B57F2C",
        },
        velvet: {
          DEFAULT: "#C1443A",
          dim: "#8C332C",
        },
        cream: "#F3EDE3",
        teal: {
          DEFAULT: "#3F9C97",
          dim: "#2C6E6A",
        },
      },
      fontFamily: {
        display: ["Bebas Neue", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      backgroundImage: {
        bulbs: "radial-gradient(circle, rgba(242,169,59,0.35) 0%, rgba(242,169,59,0) 70%)",
      },
    },
  },
  plugins: [],
}
