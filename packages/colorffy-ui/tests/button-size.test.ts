import { afterEach, expect, it } from 'vitest'
import { h } from 'vue'
import UiButton from '@/components/ui/button/Button.vue'
import UiChip from '@/components/ui/chip/Chip.vue'
import UiTabs from '@/components/ui/navigation/Tabs.vue'
import { get, mount } from './mount'

const root = document.documentElement
function icon() {
  return [
    h('i', { style: 'display: inline-block; inline-size: 1em; block-size: 1em' })
  ]
}

afterEach(() => root.removeAttribute('style'))

it.each([
  ['sm', 32, 12, 10, 4, 16, 12],
  ['md', 36, 16, 12, 8, 18, 14],
  ['lg', 48, 20, 16, 8, 22, 16]
] as const)('scales the %s button', async (size, height, padding, iconPadding, gap, iconSize, fontSize) => {
  const button = get(await mount(UiButton, { text: 'Save', size }, { icon }), 'button')
  const style = getComputedStyle(button)
  const iconBox = get(button, 'i').getBoundingClientRect()
  expect(button.getBoundingClientRect().height).toBe(height)
  expect(style.paddingInlineStart).toBe(`${iconPadding}px`)
  expect(style.paddingInlineEnd).toBe(`${padding}px`)
  expect(style.fontSize).toBe(`${fontSize}px`)
  expect(style.fontWeight).toBe('500')
  expect(iconBox.width).toBe(iconSize)
  expect(get(button, 'span').getBoundingClientRect().left - iconBox.right).toBeCloseTo(gap, 1)
})

it('adds no gap to a button without an icon', async () => {
  const button = get(await mount(UiButton, { text: 'Save' }), 'button')
  const box = button.getBoundingClientRect()
  const label = get(button, 'span').getBoundingClientRect()
  expect(label.left - box.left).toBeCloseTo(box.right - label.right, 1)
})

it('keeps the button hooks on the default size', async () => {
  root.style.setProperty('--cffy-btn-font-size', '20px')
  root.style.setProperty('--cffy-btn-padding-inline', '30px')
  const page = await mount({
    render: () => [undefined, 'sm'].map(size => h(UiButton, { text: 'Save', size }))
  })
  const [md, sm] = [
    ...page.querySelectorAll('button')
  ].map(button => getComputedStyle(button))
  expect([md?.fontSize, md?.paddingInlineStart]).toEqual(['20px', '30px'])
  expect([sm?.fontSize, sm?.paddingInlineStart]).toEqual(['12px', '12px'])
})

it.each([
  [undefined, 48, '14px'],
  ['sm', 36, '12px']
] as const)('leaves the size of %s tabs alone', async (size, height, fontSize) => {
  const tab = get(await mount(UiTabs, {
    tabs: [
      { id: 'inbox', label: 'Inbox' }
    ],
    size
  }), '.tab-link')
  expect(tab.offsetHeight).toBe(height)
  expect(getComputedStyle(tab).fontSize).toBe(fontSize)
})

it('keeps an icon button square at a small height', async () => {
  root.style.setProperty('--cffy-btn-height', '24px')
  const button = get(await mount(UiButton, { icon: true }, { icon }), 'button').getBoundingClientRect()
  const iconBox = get(document.body, 'button i').getBoundingClientRect()
  expect([button.width, button.height - button.width]).toEqual([
    24,
    expect.closeTo(0, 0)
  ])
  expect(iconBox.left - button.left).toBeCloseTo(button.right - iconBox.right, 1)
})

it('trims the padding beside a font icon only', async () => {
  const page = await mount({
    render: () => [
      h(UiButton, { text: 'Add' }, { icon }),
      h(UiButton, { text: 'Options', iconTrailing: true }, { icon }),
      h(UiButton, { text: 'Cancel' }),
      h(UiButton, { text: 'Save', loading: true }),
      h(UiButton, { text: 'Google' }, {
        icon: () => h('svg', { width: 20, height: 20 })
      })
    ]
  })
  const padding = [
    ...page.querySelectorAll('button')
  ].map((button) => {
    const style = getComputedStyle(button)
    return [style.paddingInlineStart, style.paddingInlineEnd].map(Number.parseFloat)
  })
  expect(padding).toEqual([
    [12, 16],
    [16, 12],
    [16, 16],
    [16, 16],
    [16, 16]
  ])
})

it.each([
  [{}, 12, 12],
  [
    { iconCode: '&#xe7fd;' },
    10,
    12
  ],
  [
    { selected: true },
    10,
    12
  ],
  [
    { closable: true },
    12,
    6
  ],
  [
    { closable: true, iconCode: '&#xe7fd;' },
    10,
    6
  ]
])('trims the padding beside the icon of a chip: %o', async (props, start, end) => {
  const style = getComputedStyle(get(await mount(UiChip, { text: 'Editor', ...props }), '.btn-chip'))
  expect([style.paddingInlineStart, style.paddingInlineEnd]).toEqual([`${start}px`, `${end}px`])
})

it.each([
  ['--cffy-shape-control', '0px', '0px'],
  ['--cffy-shape-control', '12px', '12px'],
  ['--cffy-btn-radius', '4px', '4px']
])('gives an icon button the radius of the other buttons: %s %s', async (token, value, radius) => {
  root.style.setProperty(token, value)
  const page = await mount({
    render: () => [
      h(UiButton, { text: 'Save' }),
      h(UiButton, { icon: true }, { icon })
    ]
  })
  expect([
    ...page.querySelectorAll('button')
  ].map(button => getComputedStyle(button).borderRadius)).toEqual([radius, radius])
})
