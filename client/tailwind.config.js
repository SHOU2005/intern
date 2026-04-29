export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#08080f', surface: '#0f0f1d', card: '#141426', card2: '#1b1b30',
        bdr: '#252545', bdr2: '#1a1a38',
        tx: '#e8e8ff', dim: '#8080bb', muted: '#50507a',
        orange: '#ff6835', olight: '#ff8c62', odim: 'rgba(255,104,53,0.1)', oglow: 'rgba(255,104,53,0.2)',
        leena: '#a855f7', priya: '#3b8eff', rahul: '#ff4d6d',
        kavya: '#ff69b4', arjun: '#00d68f', maya: '#00bfff', riya: '#14b8a6',
        green: '#00d68f', yellow: '#ffc107', red: '#ff4d6d',
      },
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','Segoe UI','system-ui','sans-serif'],
        mono: ['SF Mono','Fira Code','monospace'],
      },
      animation: {
        'pulse-dot': 'pulseDot 2s ease infinite',
        'fade-in': 'fadeIn .2s ease',
        'slide-up': 'slideUp .25s ease',
        'spin-s': 'spin .7s linear infinite',
      },
      keyframes: {
        pulseDot: { '0%,100%': { opacity: 1, transform: 'scale(1)' }, '50%': { opacity: .5, transform: 'scale(.85)' } },
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:  { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
}
