import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'
import UiSegmentedControls from '@/components/ui/navigation/SegmentedControls.vue'
import UiTabs from '@/components/ui/navigation/Tabs.vue'
import { get, mount } from './mount'

const tabs = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' }
]

it.each([
  ['UiTabs', UiTabs],
  ['UiSegmentedControls', UiSegmentedControls]
])('%s leaves the form around it to its submit button', async (_, component) => {
  const onSelect = vi.fn()
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault())
  const root = await mount({
    render: () => h('form', { onSubmit }, [
      h(component, { tabs, 'activeTab': 'yearly', 'onUpdate:activeTab': onSelect }),
      h('input'),
      h('button', { type: 'submit', class: 'save' }, 'Save')
    ])
  })

  await userEvent.click(get(root, '[id$="-monthly"]'))
  expect(onSelect).toHaveBeenCalledExactlyOnceWith('monthly')
  expect(onSubmit).not.toHaveBeenCalled()

  await userEvent.click(get(root, 'input'))
  await userEvent.keyboard('{Enter}')
  expect(onSelect).toHaveBeenCalledOnce()
  expect(onSubmit).toHaveBeenCalledOnce()
  expect(onSubmit.mock.calls[0]?.[0].submitter).toBe(get(root, '.save'))
})
