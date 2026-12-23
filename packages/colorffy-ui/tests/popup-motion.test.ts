import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import UiButtonMenu from '@/components/ui/button/ButtonMenu.vue'
import UiInputCombobox from '@/components/ui/input/Combobox.vue'
import UiInputDate from '@/components/ui/input/Date.vue'
import UiPopover from '@/components/ui/popover/Popover.vue'
import { setReducedMotion, startOf } from './motion'
import { get, mount } from './mount'

const root = document.documentElement
const PLACE = 'position: fixed; inset-inline-start: 400px;'

function mountPicker(kind: 'combobox' | 'date', top: number) {
  return mount({
    render: () => h('div', { style: `${PLACE} inset-block-start: ${top}px; inline-size: 240px` }, [
      kind === 'combobox'
        ? h(UiInputCombobox, {
            id: 'field',
            label: 'Fruit',
            options: ['Apple', 'Pear']
          })
        : h(UiInputDate, { id: 'field', label: 'Day' })
    ])
  })
}
const popper = () => document.querySelector('.v-popper__popper.v-popper--theme-dropdown')
const picker = () => document.querySelector<HTMLElement>('.listbox-popup, .calendar-popup')
const openPicker = (host: Element) => userEvent.click(page.elementLocator(host.querySelector('[aria-haspopup="dialog"]') ?? get(host, 'input')))

beforeEach(async () => {
  await page.viewport(1000, 700)
  root.style.setProperty('--cffy-popup-duration', '1s')
  root.style.setProperty('--cffy-popup-duration-out', '400ms')
})
afterEach(async () => {
  root.removeAttribute('style')
  await setReducedMotion('')
})

it.each([
  [
    'bottom',
    [0, -8]
  ],
  [
    'top',
    [0, 8]
  ],
  [
    'left',
    [8, 0]
  ],
  [
    'right',
    [-8, 0]
  ]
] as const)('opens a menu away from its button: %s', async (placement, start) => {
  const host = await mount({
    render: () => h('div', { style: `${PLACE} inset-block-start: 300px` }, [
      h(UiButtonMenu, { text: 'Menu', placement }, {
        menu: () => h('li', 'Item')
      })
    ])
  })
  get(host, '[aria-haspopup="menu"]').click()
  await expect.poll(() => startOf(popper()), { interval: 16 }).toEqual(start)
})

it('keeps a menu on the page until its closing animation ends', async () => {
  root.style.setProperty('--cffy-popup-duration', '100ms')
  const host = await mount(UiButtonMenu, { text: 'Menu' }, {
    menu: () => [
      h('li', 'Item')
    ]
  })
  const trigger = get(host, '[aria-haspopup="menu"]')
  trigger.click()
  await expect.poll(() => popper()?.classList.contains('v-popper__popper--show-to')).toBe(true)
  const ended = new Promise((resolve) => {
    popper()?.addEventListener('transitionend', event => (event as TransitionEvent).elapsedTime === 0.4 && resolve('ended'))
    setTimeout(resolve, 3000, 'cut off')
  })
  await expect.poll(() => popper()?.getAnimations().length).toBe(0)
  trigger.click()
  expect(await ended).toBe('ended')
})

it.each([
  ['combobox', 100, 'bottom', -8],
  ['combobox', 600, 'top', 8],
  ['date', 100, 'bottom', -8],
  ['date', 600, 'top', 8]
] as const)('opens a %s at %ipx on the %s side and animates it closed', async (kind, top, side, start) => {
  const host = await mountPicker(kind, top)
  await openPicker(host)
  await expect.poll(() => startOf(picker()), { interval: 16 }).toEqual([0, start])
  expect(picker()?.dataset.side).toBe(side)

  await userEvent.keyboard('{Escape}')
  expect(picker()?.classList.contains('popup-leave-active')).toBe(true)
  await expect.poll(picker).toBeNull()
})

it.each([
  ['bottom', -8],
  ['top', 8]
] as const)('opens a popover away from its button: %s', async (positionBlock, start) => {
  const host = await mount({
    render: () => h('div', [
      h('button', { popovertarget: 'panel', style: `${PLACE} inset-block-start: 300px; anchor-name: --panel` }, 'Open'),
      h(UiPopover, { id: 'panel', anchorName: '--panel', positionBlock }, {
        body: () => 'Body'
      })
    ])
  })
  get(host, 'button').click()
  await expect.poll(() => startOf(get(host, '.popover')), { interval: 16 }).toEqual([0, start])
})

it('only fades with reduced motion', async () => {
  await setReducedMotion('reduce')
  expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true)
  const host = await mountPicker('combobox', 100)
  await openPicker(host)
  await expect.poll(() => startOf(picker()), { interval: 16 }).toEqual([0, 0])
  expect(Number(getComputedStyle(picker()!).opacity)).toBeLessThan(1)
})

it('springs past its place while the fade does not', async () => {
  const host = await mountPicker('combobox', 100)
  await openPicker(host)
  await expect.poll(() => startOf(picker()), { interval: 16 }).toEqual([0, -8])
  const { transitionProperty, transitionTimingFunction } = getComputedStyle(picker()!)
  expect(transitionProperty).toBe('translate, opacity')
  expect(transitionTimingFunction).toBe('cubic-bezier(0.34, 1.56, 0.64, 1), cubic-bezier(0.05, 0.7, 0.1, 1)')
})
