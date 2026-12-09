import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { MatrixChart } from '../matrix-chart'

const meta: Meta<typeof MatrixChart> = { title: 'Mise/MatrixChart', component: MatrixChart }
export default meta
type Story = StoryObj<typeof MatrixChart>

const points = [
  { id: 'a', name: 'Flat white', marginPct: 74, sold30: 780, classification: 'star' as const },
  { id: 'b', name: 'Chicken sandwich', marginPct: 51, sold30: 480, classification: 'plowhorse' as const },
  { id: 'c', name: 'Lamb shoulder confit', marginPct: 68, sold30: 120, classification: 'puzzle' as const },
  { id: 'd', name: 'Grilled sea bass', marginPct: 42, sold30: 210, classification: 'dog' as const },
]

export const Zamalek: Story = { args: { points, marginMid: 58, soldMid: 260, maxSold: 800, maxMargin: 80 } }
