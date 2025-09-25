/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        poker: {
          green: '#0f5132',
          felt: '#2d5016', 
          gold: '#ffd700',
          red: '#dc3545',
          blue: '#0d6efd',
        }
      },
      animation: {
        'card-flip': 'cardFlip 0.6s ease-in-out',
        'chip-toss': 'chipToss 0.8s ease-out',
      },
      keyframes: {
        cardFlip: {
          '0%': { transform: 'rotateY(0deg)' },
          '50%': { transform: 'rotateY(90deg)' },
          '100%': { transform: 'rotateY(0deg)' }
        },
        chipToss: {
          '0%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-20px) scale(1.1)' },
          '100%': { transform: 'translateY(0px) scale(1)' }
        }
      }
    },
  },
  plugins: [],
}