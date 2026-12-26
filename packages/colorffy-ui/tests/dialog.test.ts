import type { Slot } from 'vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, reactive, ref } from 'vue'
import UiConfirmModal from '@/components/ui/dialog/ConfirmModal.vue'
import UiModal from '@/components/ui/dialog/Modal.vue'
import UiInputCombobox from '@/components/ui/input/Combobox.vue'
import { get, mount } from './mount'

async function open(component: typeof UiModal | typeof UiConfirmModal, props: Record<string, unknown> = {}, slots: Record<string, Slot> = {}) {
  const handle = ref<InstanceType<typeof UiModal> | null>(null)
  const root = await mount(defineComponent({
    render: () => h(component, { ref: handle, title: 'New project', ...props }, slots)
  }))
  handle.value!.showDialog()
  await nextTick()
  return get<HTMLDialogElement>(root, 'dialog')
}
const pulses = (dialog: Element) => dialog.getAnimations().filter(animation => 'animationName' in animation && animation.animationName === 'dialog-blocked')

describe.each([
  ['UiModal', UiModal],
  ['UiConfirmModal', UiConfirmModal]
])('click outside %s', (_, component) => {
  it('closes it by default', async () => {
    const dialog = await open(component)
    dialog.click()
    await nextTick()
    expect(dialog.open).toBe(false)
  })

  it('pulses each time when it can\'t close it', async () => {
    const dialog = await open(component, { closeOnClickOutside: false })
    for (let click = 0; click < 2; click++) {
      dialog.click()
      await nextTick()
      expect(dialog.open).toBe(true)
      expect(pulses(dialog)).toHaveLength(1)
      await expect.poll(() => dialog.classList.contains('dialog-blocked')).toBe(false)
    }
  })

  it('does not pulse for a click inside or on something else', async () => {
    const dialog = await open(component, { closeOnClickOutside: false })
    get(dialog, '.dialog-content').click()
    document.body.click()
    await nextTick()
    expect(pulses(dialog)).toHaveLength(0)
  })
})

describe.each([
  ['UiModal', UiModal],
  ['UiConfirmModal', UiConfirmModal]
])('esc in %s', (_, component) => {
  it('closes it by default, also when a click outside can\'t', async () => {
    const dialog = await open(component, { closeOnClickOutside: false })
    await userEvent.keyboard('{Escape}')
    expect(dialog.open).toBe(false)
  })

  it('pulses it every time without closing it', async () => {
    const dialog = await open(component, { closeOnEsc: false })
    for (let press = 0; press < 3; press++) {
      await userEvent.keyboard('{Escape}')
      expect(dialog.open).toBe(true)
      expect(dialog.classList).toContain('dialog-blocked')
      await expect.poll(() => dialog.classList.contains('dialog-blocked')).toBe(false)
    }
  })
})

describe('esc inside a dialog that it can\'t close', () => {
  it('keeps the dialog open while it loads', async () => {
    const props = reactive({ closeOnEsc: false, isLoading: false })
    const dialog = await open(UiConfirmModal, props)
    get(dialog, '.dialog-footer .btn:last-child').focus()
    props.isLoading = true
    await nextTick()
    for (let press = 0; press < 3; press++)
      await userEvent.keyboard('{Escape}')
    expect(dialog.open).toBe(true)
  })

  it('closes a popover first', async () => {
    const dialog = await open(UiModal, { closeOnEsc: false }, {
      body: () => [
        h('button', { popovertarget: 'tips' }, 'Tips'),
        h('div', { id: 'tips', popover: 'auto' }, 'Text')
      ]
    })
    await userEvent.click(get(dialog, 'button'))
    await userEvent.keyboard('{Escape}')
    expect(get(dialog, '#tips').matches(':popover-open')).toBe(false)
    expect(dialog.classList).not.toContain('dialog-blocked')
    expect(dialog.open).toBe(true)
  })

  it('closes the list of a field first', async () => {
    const dialog = await open(UiModal, { closeOnEsc: false }, {
      body: () => [
        h(UiInputCombobox, {
          id: 'city',
          label: 'City',
          options: ['Rome', 'Lima']
        })
      ]
    })
    await userEvent.click(get(dialog, 'input'))
    await expect.poll(() => get(dialog, 'input').getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{Escape}')
    expect(get(dialog, 'input').getAttribute('aria-expanded')).toBe('false')
    expect(dialog.classList).not.toContain('dialog-blocked')
  })

  it('only closes a dialog opened from it', async () => {
    const dialog = await open(UiModal, { closeOnEsc: false }, {
      body: () => [
        h('dialog', { id: 'inner' }, [
          h('button', 'Ok')
        ])
      ]
    })
    const inner = get<HTMLDialogElement>(dialog, '#inner')
    inner.showModal()
    await userEvent.keyboard('{Escape}')
    expect([inner.open, dialog.open]).toEqual([false, true])
    expect(dialog.classList).not.toContain('dialog-blocked')
  })
})

it.each([
  ['UiModal', UiModal, {}],
  [
    'a side sheet',
    UiModal,
    { mode: 'side-sheet' }
  ],
  ['UiConfirmModal', UiConfirmModal, {}]
])('blurs the page behind %s only with backdropBlur', async (_, component, props) => {
  const blur = (dialog: Element) => getComputedStyle(dialog, '::backdrop').backdropFilter
  expect(blur(await open(component, props))).toBe('none')
  expect(blur(await open(component, { ...props, backdropBlur: true }))).toBe('blur(5px)')
})
