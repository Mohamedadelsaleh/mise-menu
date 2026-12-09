import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './.storybook/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101010',
        paper: '#FFFFFF',
        bone: '#F4F1EA',
        soft: '#6B6862',
        tomato: '#E4572E',
        saffron: '#F3B61F',
        olive: '#5C7A3B',
        sky: '#2D5BFF',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '20px', pill: '999px' },
      boxShadow: { hard: '4px 4px 0 #101010', 'hard-sm': '2px 2px 0 #101010' },
      letterSpacing: { tightish: '-0.02em', label: '0.12em' },
    },
  },
  plugins: [],
}
export default config
