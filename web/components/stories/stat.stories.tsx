import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Stat } from '../stat'

const meta: Meta<typeof Stat> = { title: 'Mise/Stat', component: Stat }
export default meta
type Story = StoryObj<typeof Stat>

export const FoodCost: Story = { args: { label: 'food cost', value: '31.4%', hint: 'of net sales, last 30 days', tone: 'olive' } }
export const Margin: Story = { args: { label: 'gross margin', value: '68.6%', hint: 'after recipe cost', tone: 'ink' } }
export const Warning: Story = { args: { label: 'dishes under 55%', value: '4', hint: 'needs a price or recipe move', tone: 'tomato' } }
