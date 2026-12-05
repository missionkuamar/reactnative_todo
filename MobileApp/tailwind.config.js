/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")], // 👈 Yeh line add kar di hai
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6', // Blue
        darkBg: '#121212',
        darkCard: '#1E1E1E',
        darkText: '#E0E0E0',
        lightBg: '#F9FAFB',
        lightCard: '#FFFFFF',
      }
    },
  },
  plugins: [],
};