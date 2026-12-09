import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { RecipeRow } from '../recipe-row'

const meta: Meta<typeof RecipeRow> = { title: 'Mise/RecipeRow', component: RecipeRow }
export default meta
type Story = StoryObj<typeof RecipeRow>

export const Default: Story = {
  args: { name: 'Beef chuck', qty: 0.24, unit: 'kg', unitCost: 290, lineCost: 69.6, share: 58 },
}
export const WithAction: Story = {
  args: {
    name: 'Olive oil',
    qty: 0.02,
    unit: 'l',
    unitCost: 250,
    lineCost: 5,
    share: 6,
    actionSlot: <button className="btn-danger">remove</button>,
  },
}
