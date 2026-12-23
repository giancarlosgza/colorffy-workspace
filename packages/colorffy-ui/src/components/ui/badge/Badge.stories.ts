import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UiBadge from './Badge.vue'

const meta = {
  title: 'Components/Badge',
  component: UiBadge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'filled',
        'tonal',
        'outline',
        'gradient'
      ]
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'accent',
        'neutral',
        'success',
        'warning',
        'danger',
        'info'
      ]
    },
    text: { control: 'text' },
    iconCode: { control: 'text' },
    size: {
      control: 'select',
      options: ['sm']
    },
    pill: { control: 'boolean' },
    dot: { control: 'boolean' },
    max: { control: 'number' },
    attached: { control: 'boolean' }
  }
} satisfies Meta<typeof UiBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    text: 'Default'
  }
}

export const Primary: Story = {
  args: {
    color: 'primary',
    text: 'Primary'
  }
}

export const Secondary: Story = {
  args: {
    color: 'secondary',
    text: 'Secondary'
  }
}

export const Success: Story = {
  args: {
    color: 'success',
    text: 'Success'
  }
}

export const Warning: Story = {
  args: {
    color: 'warning',
    text: 'Warning'
  }
}

export const Danger: Story = {
  args: {
    color: 'danger',
    text: 'Danger'
  }
}

export const Outline: Story = {
  args: {
    variant: 'outline',
    text: 'Outline'
  }
}

export const Dot: Story = {
  args: {
    color: 'danger',
    dot: true
  }
}

export const MaxCount: Story = {
  args: {
    color: 'danger',
    pill: true,
    text: '120',
    max: 99
  }
}

export const Attached: Story = {
  args: {
    color: 'danger',
    pill: true,
    text: '3',
    max: 9,
    attached: true
  },
  render: args => ({
    components: { UiBadge },
    setup() {
      return { args }
    },
    template: `
      <div class="position-relative d-inline-block">
        <button type="button" style="width: 48px; height: 48px; border-radius: 50%;">
          <i class="ph ph-bell" />
        </button>
        <UiBadge v-bind="args" />
      </div>
    `
  })
}

export const AllVariants: Story = {
  args: {
    text: 'Badge'
  },
  render: args => ({
    components: { UiBadge },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <UiBadge text="Default" />
        <UiBadge color="primary" text="Primary" />
        <UiBadge color="secondary" text="Secondary" />
        <UiBadge color="accent" text="Accent" />
        <UiBadge color="success" text="Success" />
        <UiBadge color="warning" text="Warning" />
        <UiBadge color="danger" text="Danger" />
        <UiBadge variant="outline" text="Outline" />
      </div>
    `
  })
}
