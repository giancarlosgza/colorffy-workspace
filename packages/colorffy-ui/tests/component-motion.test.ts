import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, reactive } from 'vue'
import UiAccordion from '@/components/ui/accordion/Accordion.vue'
import UiAlertToast from '@/components/ui/alert/AlertToast.vue'
import UiModal from '@/components/ui/dialog/Modal.vue'
import UiSegmentedControls from '@/components/ui/navigation/SegmentedControls.vue'
import UiTabs from '@/components/ui/navigation/Tabs.vue'
import UiSidebar from '@/components/ui/sidebar/Sidebar.vue'
import { setReducedMotion, startOf } from './motion'
import { get, mount } from './mount'

const root = document.documentElement

function endOf(element: Element, property: string): Promise<number> {
  return new Promise((resolve) => {
    element.addEventListener('transitionend', (event) => {
      const { propertyName, elapsedTime } = event as TransitionEvent
      if (event.target === element && propertyName === property)
        resolve(elapsedTime)
    })
    setTimeout(resolve, 3000, -1)
  })
}
async function mountSideSheet() {
  let modal: InstanceType<typeof UiModal> | null = null
  const host = await mount({
    render: () => h(UiModal, {
      ref: (instance: unknown) => (modal = instance as typeof modal),
      mode: 'side-sheet',
      title: 'Profile'
    })
  })
  return {
    dialog: get<HTMLDialogElement>(host, 'dialog'),
    modal: modal! as InstanceType<typeof UiModal>
  }
}

beforeEach(() => page.viewport(1200, 700))
afterEach(async () => {
  root.removeAttribute('style')
  await setReducedMotion('')
})

it('slides the side sheet all the way out before hiding it', async () => {
  root.style.setProperty('--cffy-dialog-duration', '50ms')
  const { dialog, modal } = await mountSideSheet()
  modal.showDialog()
  await expect.poll(() => dialog.getAnimations().length).toBe(0)

  const ended = endOf(dialog, 'translate')
  modal.closeDialog()
  expect(await ended).toBeCloseTo(0.2)
  await expect.poll(() => getComputedStyle(dialog).display).toBe('none')
})

it('only fades the side sheet with reduced motion', async () => {
  await setReducedMotion('reduce')
  const { dialog, modal } = await mountSideSheet()
  modal.showDialog()
  const left = dialog.getBoundingClientRect().left
  expect(Number(getComputedStyle(dialog).opacity)).toBeLessThan(0.5)
  await expect.poll(() => dialog.getAnimations().length).toBe(0)
  expect(dialog.getBoundingClientRect().left).toBeCloseTo(left, 0)
})

it.each([
  ['bottom', 16],
  ['top-right', -16]
] as const)('moves a toast in from its edge and back out: %s', async (placement, edge) => {
  root.style.setProperty('--cffy-transition-enter-duration', '300ms')
  let toast: InstanceType<typeof UiAlertToast> | null = null
  await mount({
    render: () => h(UiAlertToast, {
      ref: (instance: unknown) => (toast = instance as typeof toast)
    })
  })
  const alert = () => document.querySelector('.alert-snackbar')?.closest('[class*="slide-"]') ?? null
  toast!.showToast({ message: 'Saved', placement, duration: 600 })
  await expect.poll(() => startOf(alert()), { interval: 16 }).toEqual([0, edge])

  await expect.poll(() => alert()?.className, { interval: 16 }).toContain('leave-to')
  const move = alert()?.getAnimations().find(animation => (animation as CSSTransition).transitionProperty === 'translate')
  expect((move?.effect as KeyframeEffect).getKeyframes()[1]?.translate).toBe(`0px ${edge}px`)
})

it('fades the backdrop of the phone sidebar', async () => {
  await page.viewport(375, 700)
  const props = reactive({ open: false })
  const host = await mount(UiSidebar, props)
  const fading = () => host.querySelector('.drawer-overlay')?.getAnimations().map(animation => (animation as CSSTransition).transitionProperty)
  props.open = true
  await expect.poll(fading, { interval: 16 }).toEqual(['opacity'])
  await expect.poll(fading).toEqual([])
  props.open = false
  await expect.poll(fading, { interval: 16 }).toEqual(['opacity'])
  await expect.poll(() => host.querySelector('.drawer-overlay')).toBeNull()
})

it('moves a segmented control like pill tabs', async () => {
  const tabs = [
    { id: 'grid', label: 'Grid' },
    { id: 'list', label: 'List' }
  ]
  const host = await mount({
    render: () => h('div', [
      h(UiTabs, { tabs, variant: 'pills' }),
      h(UiSegmentedControls, { tabs })
    ])
  })
  const motionOf = (selector: string) => {
    const { transitionProperty, transitionDuration, transitionTimingFunction } = getComputedStyle(get(host, selector))
    return { transitionProperty, transitionDuration, transitionTimingFunction }
  }
  expect(motionOf('.pill-indicator')).toEqual(motionOf('.tab-indicator'))
  expect(motionOf('.segmented-control-link')).toEqual(motionOf('.tab-link'))

  const active = get(host, '.segmented-control-link.active')
  await userEvent.hover(page.elementLocator(active))
  await expect.poll(() => getComputedStyle(active).backgroundColor).toBe('rgba(0, 0, 0, 0)')
})

it('opens an accordion smoothly, without growing past its height', async () => {
  const host = await mount({
    render: () => h('div', { class: 'accordion-group' }, [
      h(UiAccordion, { title: 'Brief' }, {
        content: () => h('p', { style: 'block-size: 200px' }, 'Text')
      })
    ])
  })
  const details = get(host, 'details')
  const heights = [details.getBoundingClientRect().height]
  get(host, 'summary').click()
  const start = performance.now()
  while (performance.now() - start < 700) {
    heights.push(details.getBoundingClientRect().height)
    await new Promise(requestAnimationFrame)
  }
  const [closed = 0, first = 0] = heights
  const open = details.getBoundingClientRect().height
  expect(open - closed).toBeGreaterThan(100)
  expect(first - closed).toBeLessThan(10)
  expect(Math.max(...heights)).toBeLessThanOrEqual(open + 0.5)
})
