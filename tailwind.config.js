/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // RSection accent variants — used via dynamic object lookup
    'bg-indigo-50', 'border-indigo-200', 'text-indigo-700',
    'bg-green-50',  'border-green-200',  'text-green-700',
    'bg-blue-50',   'border-blue-200',   'text-blue-700',
    'bg-violet-50', 'border-violet-200', 'text-violet-700',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
