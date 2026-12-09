import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { DishCard } from '../dish-card'

const meta: Meta<typeof DishCard> = { title: 'Mise/DishCard', component: DishCard }
export default meta
type Story = StoryObj<typeof DishCard>

export const Star: Story = {
  args: { id: 'dish-fatteh', name: 'Smoked aubergine fatteh', outletName: 'Mise Zamalek', category: 'starters', price: 145, cost: 38.4, marginPct: 73.5, sold30: 420 },
}
export const Thin: Story = {
  args: { id: 'dish-bass-grill', name: 'Grilled sea bass', outletName: 'Mise Zamalek', category: 'mains', price: 420, cost: 241.8, marginPct: 42.4, sold30: 210 },
}
