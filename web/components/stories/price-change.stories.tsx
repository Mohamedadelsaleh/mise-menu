import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PriceChange } from '../price-change'

const meta: Meta<typeof PriceChange> = { title: 'Mise/PriceChange', component: PriceChange }
export default meta
type Story = StoryObj<typeof PriceChange>

export const Up: Story = { args: { pct: 13.3, since: 'Sep' } }
export const Down: Story = { args: { pct: -4.2, since: 'Sep' } }
export const Flat: Story = { args: { pct: 0.2 } }
