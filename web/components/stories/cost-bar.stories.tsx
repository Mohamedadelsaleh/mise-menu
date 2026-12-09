import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CostBar } from '../cost-bar'

const meta: Meta<typeof CostBar> = { title: 'Mise/CostBar', component: CostBar }
export default meta
type Story = StoryObj<typeof CostBar>

export const ProteinLed: Story = {
  args: {
    slices: [
      { name: 'Beef chuck', share: 58, color: '#E4572E' },
      { name: 'Rice', share: 18, color: '#F3B61F' },
      { name: 'Onion', share: 12, color: '#5C7A3B' },
      { name: 'Spices', share: 12, color: '#2D5BFF' },
    ],
  },
}
export const Spread: Story = {
  args: {
    slices: [
      { name: 'Flour', share: 26, color: '#E4572E' },
      { name: 'Butter', share: 24, color: '#F3B61F' },
      { name: 'Sugar', share: 18, color: '#5C7A3B' },
      { name: 'Milk', share: 16, color: '#2D5BFF' },
      { name: 'Eggs', share: 16, color: '#101010' },
    ],
  },
}
