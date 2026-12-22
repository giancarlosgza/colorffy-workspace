import type { StorybookConfig } from '@storybook/vue3-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  storySorts: [
    {
      order: [
        'Layouts',
        [
          'HeaderContent',
          'PaneContent'
        ],
        'Components',
        [
          'Accordion',
          'Alert',
          'Avatar',
          'Badge',
          'Button',
          'Card',
          'Datatable',
          'Input',
          [
            'Text',
            'Checkbox',
            'ColorPicker',
            'Range',
            'Select',
            'TextArea'
          ],
          'Link',
          'List',
          'Modal',
          'Navigation',
          ['NavigationBar', 'Tabs'],
          'Progress',
          ['ProgressBar', 'ProgressSpinner'],
          'Sidebar',
          'Icon'
        ],
        'States',
        [
          'Empty',
          'Loading',
          'ExpressiveLoading',
          'ShapeLoading',
          'BaseSkeleton',
          'GridSkeleton',
          'TableSkeleton'
        ]
      ],
      method: 'alphabetical'
    }
  ],
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y'
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {}
  },
  docs: {},
  core: {
    disableWhatsNewNotifications: true,
    disableTelemetry: true
  }
}

export default config
