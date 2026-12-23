import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, reactive } from 'vue'
import UiAlertToast from '@/components/ui/alert/AlertToast.vue'
import UiModal from '@/components/ui/dialog/Modal.vue'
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
