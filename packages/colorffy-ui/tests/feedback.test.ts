import { describe, expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import StateEmpty from '@/components/state/Empty.vue'
import UiButton from '@/components/ui/button/Button.vue'
import UiConfirmModal from '@/components/ui/dialog/ConfirmModal.vue'
import { get, mount } from './mount'

function visibleText(root: ParentNode) {
  return [
    ...root.querySelectorAll<HTMLElement>('span:not(.icon-spinner-stack)')
  ]
    .filter(element => getComputedStyle(element).visibility === 'visible')
    .map(element => element.textContent?.trim())
}

describe('loading button', () => {
  it('shows loadingText beside the spinner', async () => {
    const root = await mount(UiButton, { text: 'Save', loading: true, loadingText: 'Saving…' })
    expect(visibleText(root)).toEqual(['Saving…'])
    expect(get<HTMLButtonElement>(root, 'button').disabled).toBe(true)
  })

  it('keeps its width without loadingText', async () => {
    const props = reactive({ text: 'Save changes', loading: false })
    const root = await mount(UiButton, props)
    const before = get(root, 'button').offsetWidth
    props.loading = true
    await nextTick()
    expect(get(root, 'button').offsetWidth).toBe(before)
    expect(visibleText(root)).toEqual([])
  })
})

describe('confirm modal', () => {
  async function confirmButton(props: Record<string, unknown>) {
    const root = await mount(UiConfirmModal, { isLoading: true, ...props })
    get<HTMLDialogElement>(root, 'dialog').showModal()
    return get(root, '.dialog-footer .btn-filled')
  }

  it('shows its loading label', async () => {
    expect(visibleText(await confirmButton({ confirmLabel: 'Archive', loadingLabel: 'Archiving…' }))).toEqual(['Archiving…'])
  })

  it('shows only the spinner for a custom confirm label', async () => {
    expect(visibleText(await confirmButton({ confirmLabel: 'Archive' }))).toEqual([])
  })
})

describe('empty state', () => {
  it('replaces the icon with the image slot', async () => {
    const root = await mount(StateEmpty, { title: 'No photos', useCustomIcon: true }, {
      image: () => [
        h('img', { alt: '' })
      ]
    })
    expect(root.querySelector('img')).not.toBeNull()
    expect(root.querySelector('i, .icon-state-wrapper')).toBeNull()
  })
})
