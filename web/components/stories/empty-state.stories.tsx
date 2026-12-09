import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { EmptyState } from '../empty-state'

const meta: Meta<typeof EmptyState> = { title: 'Mise/EmptyState', component: EmptyState }
export default meta
type Story = StoryObj<typeof EmptyState>

export const NoComponents: Story = {
  args: {
    title: 'No ingredients on this recipe yet',
    body: 'Add the first ingredient to start costing this dish. Costs update as soon as a pack price changes.',
    action: <button className="btn-quiet mt-2">Add ingredient</button>,
  },
}
