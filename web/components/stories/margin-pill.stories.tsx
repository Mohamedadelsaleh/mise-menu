import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { MarginPill } from '../margin-pill'

const meta: Meta<typeof MarginPill> = { title: 'Mise/MarginPill', component: MarginPill }
export default meta
type Story = StoryObj<typeof MarginPill>

export const Healthy: Story = { args: { pct: 71.2 } }
export const Thin: Story = { args: { pct: 54.8, label: 'under target' } }
export const Losing: Story = { args: { pct: 38.1 } }
