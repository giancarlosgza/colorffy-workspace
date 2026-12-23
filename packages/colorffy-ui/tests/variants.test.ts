import { describe, expect, it } from 'vitest'
import UiAccordionGroup from '@/components/ui/accordion/AccordionGroup.vue'
import UiBadge from '@/components/ui/badge/Badge.vue'
import UiButtonToggleGroup from '@/components/ui/button/ButtonToggleGroup.vue'
import UiTabs from '@/components/ui/navigation/Tabs.vue'
import { get, mount } from './mount'

const tabs = [
  {
    id: 'inbox',
    label: 'Inbox',
    badge: { text: '3', variant: 'tonal', color: 'success' as const }
  },
  { id: 'spam', label: 'Spam' }
]

describe('badge', () => {
  it.each([
    [{}, 'badge badge-primary'],
    [
      { color: 'success' },
      'badge badge-success'
    ],
    [
      { variant: 'filled', color: 'danger' },
      'badge badge-danger'
    ],
    [
      { variant: 'tonal', color: 'info' },
      'badge badge-tonal tonal-info'
    ],
    [
      { variant: 'tonal', color: 'neutral' },
      'badge badge-tonal tonal-default'
    ],
    [
      { variant: 'outline', color: 'success' },
      'badge badge-outline'
    ],
    [
      { variant: 'success' },
      'badge badge-success'
    ],
    [
      { variant: 'default' },
      'badge badge-default'
    ],
    [
      { variant: 'tonal tonal-warning' },
      'badge badge-tonal tonal-warning'
    ],
    [
      { variant: 'brand' },
      'badge badge-brand'
    ]
  ])('turns %o into its classes', async (props, classes) => {
    const host = await mount(UiBadge, { text: 'New', ...props })
    expect(get(host, '.badge').className).toBe(classes)
  })

  it('takes a color inside tabs and toggles', async () => {
    const host = await mount(UiTabs, { tabs })
    expect(get(host, '.badge').className).toContain('tonal-success')
    const toggle = await mount(UiButtonToggleGroup, {
      options: [
        {
          id: 'yearly',
          title: 'Yearly',
          badge: { text: 'Save 20%', color: 'accent' }
        }
      ]
    })
    expect(get(toggle, '.badge').className).toContain('badge-accent')
  })
})

describe('tabs and accordion', () => {
  it.each([
    [
      { variant: 'pills', rounded: true },
      true
    ],
    [
      { pillTabs: true, rounded: true },
      true
    ],
    [
      { variant: 'underline', pillTabs: true, rounded: true },
      false
    ],
    [
      { rounded: true },
      false
    ]
  ])('renders pills for %o: %s', async (props, pills) => {
    const { classList } = get(await mount(UiTabs, { tabs, ...props }), '.tabs-navigation')
    expect(classList.contains('tabs-pills')).toBe(pills)
    expect(classList.contains('tabs-rounded')).toBe(pills)
  })

  it('looks the same with the old and the new transparent prop', async () => {
    const old = await mount(UiAccordionGroup, { isTransparent: true })
    const current = await mount(UiAccordionGroup, { variant: 'transparent' })
    expect(get(current, '.accordion-group').className).toBe(get(old, '.accordion-group').className)
  })
})
