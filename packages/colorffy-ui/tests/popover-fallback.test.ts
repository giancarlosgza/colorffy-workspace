import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import UiPopover from '@/components/ui/popover/Popover.vue'
import { resolvePopoverPlacement } from '@/composables/usePopoverFallback'
import { get, mount } from './mount'

const VIEW = { width: 1000, height: 800 }
const PANEL = { width: 300, height: 200 }
function at(left: number, top: number) {
  return {
    left,
    top,
    right: left + 100,
    bottom: top + 40
  }
}

beforeEach(() => {
  const supports = CSS.supports.bind(CSS)
  vi.spyOn(CSS, 'supports').mockImplementation((...args: [string, string?]) => args[0] !== 'anchor-name' && supports(...args as [string, string]))
})

afterEach(() => {
  vi.restoreAllMocks()
})

it.each([
  [
    'fits',
    at(400, 400),
    'bottom',
    'left',
    { side: 'bottom', left: 400 }
  ],
  [
    'fits at the right edge',
    at(400, 400),
    'top',
    'right',
    { side: 'top', left: 200 }
  ],
  [
    'has no room below',
    at(400, 700),
    'bottom',
    'left',
    { side: 'top', left: 400 }
  ],
  [
    'has no room above',
    at(400, 50),
    'top',
    'left',
    { side: 'bottom', left: 400 }
  ],
  [
    'has no room to the right',
    at(880, 400),
    'bottom',
    'left',
    { side: 'bottom', left: 680 }
  ],
  [
    'has no room to the left',
    at(20, 400),
    'bottom',
    'right',
    { side: 'bottom', left: 20 }
  ]
] as const)('picks a place when it %s', (_, anchor, positionBlock, positionInline, expected) => {
  expect(resolvePopoverPlacement(anchor, PANEL, VIEW, { positionBlock, positionInline })).toEqual(expected)
})

it('keeps a popover wider than the screen at its start', () => {
  expect(resolvePopoverPlacement(at(400, 400), { width: 1200, height: 200 }, VIEW, { positionBlock: 'bottom', positionInline: 'left' }).left).toBe(8)
})

function mountPopover(props = {}) {
  return mount({
    render: () => h('div', {
      style: 'block-size: 2000px'
    }, [
      h('button', { popovertarget: 'panel', style: 'position: absolute; inset: 300px auto auto 200px; inline-size: 240px' }, 'Open'),
      h(UiPopover, {
        id: 'panel',
        anchorName: '--missing',
        positionBlock: 'bottom',
        ...props
      }, {
        header: () => [
          h('button', { popovertarget: 'panel', popovertargetaction: 'hide' }, 'Close')
        ],
        body: () => 'Body'
      })
    ])
  })
}

it('opens next to its button without anchor positioning, and follows it', async () => {
  await page.viewport(1200, 700)
  // Chrome keeps its anchored rules, which would make the panel absolute
  const root = await mountPopover({ size: 'sm', style: 'position: fixed' })
  const button = get(root, 'button')
  const panel = get(root, '.popover')
  const gap = () => Math.round(panel.getBoundingClientRect().top - button.getBoundingClientRect().bottom)

  button.click()
  await expect.poll(gap).toBe(10)
  expect(panel.getBoundingClientRect().left).toBeCloseTo(button.getBoundingClientRect().left, 0)
  expect(panel.getBoundingClientRect().width).toBeCloseTo(240, 0)

  window.scrollTo(0, 120)
  await expect.poll(() => Math.round(button.getBoundingClientRect().top)).toBe(180)
  await expect.poll(gap).toBe(10)
  window.scrollTo(0, 0)
})

it('stays centered on phones', async () => {
  await page.viewport(375, 700)
  const root = await mountPopover()
  const panel = get(root, '.popover')
  get(root, 'button').click()
  await expect.poll(() => panel.matches(':popover-open') && panel.getAnimations().length === 0).toBe(true)
  const box = panel.getBoundingClientRect()
  expect(panel.dataset.placed).toBeUndefined()
  expect(box.left + box.width / 2).toBeCloseTo(document.documentElement.clientWidth / 2, 0)
})

it('leaves the place to the stylesheet when the browser can anchor it', async () => {
  vi.restoreAllMocks()
  await page.viewport(1200, 700)
  const root = await mountPopover()
  const panel = get(root, '.popover')
  get(root, 'button').click()
  await expect.poll(() => panel.matches(':popover-open')).toBe(true)
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  expect(panel.dataset.placed).toBeUndefined()
  expect(panel.style.top).toBe('')
})
