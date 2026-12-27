import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import UiAccordion from '@/components/ui/accordion/Accordion.vue'
import UiAccordionGroup from '@/components/ui/accordion/AccordionGroup.vue'
import UiBadge from '@/components/ui/badge/Badge.vue'
import UiButtonToggleGroup from '@/components/ui/button/ButtonToggleGroup.vue'
import UiIconSvg from '@/components/ui/icon/Svg.vue'
import UiIconTile from '@/components/ui/icon/Tile.vue'
import UiListGroup from '@/components/ui/list/ListGroup.vue'
import UiListItem from '@/components/ui/list/ListItem.vue'
import UiTabs from '@/components/ui/navigation/Tabs.vue'
import { get, mount } from './mount'

const root = document.documentElement
const tabs = [
  {
    id: 'inbox',
    label: 'Inbox',
    badge: { text: '3', variant: 'tonal', color: 'success' as const }
  },
  { id: 'spam', label: 'Spam' }
]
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

afterEach(() => {
  root.removeAttribute('style')
  root.classList.remove('dark-mode')
})

function luminance(color: string): number {
  const context = document.createElement('canvas').getContext('2d')!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = [
    ...context.getImageData(0, 0, 1, 1).data
  ].map((channel) => {
    const value = channel / 255
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrastOf(element: Element): number {
  const { color, backgroundColor } = getComputedStyle(element)
  const [light = 0, dark = 0] = [
    luminance(color),
    luminance(backgroundColor)
  ].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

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
      { color: 'neutral' },
      'badge badge-default'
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

  it.each([1, 2, 3])('squares every corner of %i accordions', async (count) => {
    const root = await mount(UiAccordionGroup, { shape: 'square' }, {
      default: () => Array.from({ length: count }, () => h(UiAccordion, { title: 'Question' }))
    })
    const corners = [
      ...root.querySelectorAll('.accordion, .accordion-header')
    ].map(item => getComputedStyle(item).borderRadius)
    expect(corners).toEqual(Array.from({ length: count * 2 }).fill('0px'))
  })
})

it.each([1, 2, 3])('squares every corner of a flush list with %i items', async (count) => {
  const root = await mount(UiListGroup, { variant: 'flush' }, {
    default: () => Array.from({ length: count }, () => h(UiListItem, { title: 'Item' }))
  })
  const corners = [
    ...root.querySelectorAll('.list-group-item, .list-item')
  ].map(item => getComputedStyle(item).borderRadius)
  expect(corners).toEqual(Array.from({ length: count * 2 }).fill('0px'))
})

describe('icon tile', () => {
  it.each(['2xs', 'xs', 'sm', 'md', 'lg'] as const)('is a square that never stretches: %s', async (size) => {
    const host = await mount({
      render: () => h('div', { style: 'display: grid; block-size: 200px; inline-size: 300px' }, [
        h(UiIconTile, { iconCode: '&#xe876;', size })
      ])
    })
    const { width, height } = get(host, '.icon-tile').getBoundingClientRect()
    expect([width, height]).toEqual(Array.from({ length: 2 }).fill({
      '2xs': 24,
      'xs': 32,
      'sm': 40,
      'md': 48,
      'lg': 64
    }[size]))
    expect(getComputedStyle(get(host, 'i')).fontSize).toBe({
      '2xs': '14px',
      'xs': '16px',
      'sm': '20px',
      'md': '24px',
      'lg': '32px'
    }[size])
  })

  it.each(['light', 'dark'])('keeps every color readable: %s', async (scheme) => {
    root.classList.toggle('dark-mode', scheme === 'dark')
    for (const variant of ['tonal', 'filled'] as const) {
      for (const color of colors) {
        const tile = get(await mount(UiIconTile, { iconCode: '&#xe876;', variant, color }), '.icon-tile')
        expect(contrastOf(tile), `${variant} ${color}`).toBeGreaterThan(3)
      }
    }
  })

  it('reads the public hooks and takes any icon in the slot', async () => {
    root.style.setProperty('--cffy-icon-tile-bg-color', 'rgb(1, 2, 3)')
    const host = await mount(UiIconTile, { iconCode: '&#xe876;' }, {
      default: () => [
        h(UiIconSvg, { content: '<svg viewBox="0 0 1 1"></svg>', size: 20 })
      ]
    })
    expect(getComputedStyle(get(host, '.icon-tile')).backgroundColor).toBe('rgb(1, 2, 3)')
    expect(get(host, 'svg').getBoundingClientRect().width).toBe(20)
    expect(host.querySelector('i')).toBeNull()
  })

  it('names a symbol that carries meaning', async () => {
    const host = await mount(UiIconTile, { iconCode: '&#xe876;', decorative: false, ariaLabel: 'Done' })
    expect(get(host, '[role="img"]').getAttribute('aria-label')).toBe('Done')
  })
})
