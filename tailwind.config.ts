import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        terracotta: {
          DEFAULT: '#C17B5A',
          50: '#FAF3EF',
          100: '#F2E1D5',
          200: '#E5C3AB',
          300: '#D8A581',
          400: '#CB8757',
          500: '#C17B5A',
          600: '#A66240',
          700: '#7D4A30',
          800: '#543220',
          900: '#2B1910',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
