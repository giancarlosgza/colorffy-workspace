import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UiIconTile from './Tile.vue'

const colors = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'success',
  'warning',
  'danger',
  'info'
] as const

const meta = {
  title: 'Components/Icon/Tile',
  component: UiIconTile,
  tags: ['autodocs'],
  args: {
    iconCode: '&#xe876;'
  },
  argTypes: {
    iconCode: { control: 'text' },
    variant: {
      control: 'select',
      options: ['tonal', 'filled', 'outline']
    },
    color: { control: 'select', options: colors },
    size: {
      control: 'select',
      options: ['2xs', 'xs', 'sm', 'md', 'lg']
    },
    rounded: { control: 'boolean' },
    decorative: { control: 'boolean' },
    ariaLabel: { control: 'text' }
  }
} satisfies Meta<typeof UiIconTile>

export default meta
type Story = StoryObj<typeof meta>

export const Tonal: Story = {}

export const Filled: Story = {
  args: { variant: 'filled', color: 'success' }
}

export const Outline: Story = {
  args: { variant: 'outline', rounded: true }
}

export const Colors: Story = {
  render: args => ({
    components: { UiIconTile },
    setup: () => ({
      args,
      colors,
      sizes: ['2xs', 'xs', 'sm', 'md', 'lg']
    }),
    template: `
      <div class="d-grid gap-3">
        <div v-for="variant in ['tonal', 'filled', 'outline']" :key="variant" class="d-flex gap-2">
          <UiIconTile v-for="color in colors" :key="color" v-bind="args" :variant="variant" :color="color" />
        </div>
        <div class="d-flex align-items-center gap-2">
          <UiIconTile v-for="size in sizes" :key="size" v-bind="args" :size="size" />
        </div>
      </div>
    `
  })
}
