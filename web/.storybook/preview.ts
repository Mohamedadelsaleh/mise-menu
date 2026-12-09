import type { Preview } from '@storybook/nextjs-vite'
import '../app/globals.css'

const preview: Preview = {
  parameters: {
    backgrounds: { default: 'bone', values: [{ name: 'bone', value: '#F4F1EA' }, { name: 'white', value: '#FFFFFF' }] },
    layout: 'padded',
  },
}
export default preview
