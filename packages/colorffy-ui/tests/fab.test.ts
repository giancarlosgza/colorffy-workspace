import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import UiHeaderContent from '@/components/layout/HeaderContent.vue'
import UiButton from '@/components/ui/button/Button.vue'
import UiButtonFabGroup from '@/components/ui/button/ButtonFabGroup.vue'
import { get, mount } from './mount'

function icon() {
  return [
    h('i', { style: 'inline-size: 1em; block-size: 1em' })
  ]
}
const isShown = (root: ParentNode, selector: string) => get(root, selector).getClientRects().length > 0

it.each([375, 767, 768, 991, 992, 1280])('shows either the header actions or the FAB at %ipx', async (width) => {
  await page.viewport(width, 700)
  const root = await mount({
    render: () => h('div', { class: 'container' }, [
      h(UiHeaderContent, { title: 'Projects', hideActionsWhenNarrow: true }, {
        actions: () => [
          h(UiButton, { text: 'New project' })
        ]
      }),
      h(UiButtonFabGroup, null, () => h(UiButton, { text: 'New project', customClass: 'btn-fab fab-mobile' }, { icon }))
    ])
  })
  expect(isShown(root, '.fab-mobile')).toBe(!isShown(root, '.header-actions'))
})

it('hides the label of a loading FAB on phones but not its spinner', async () => {
  await page.viewport(375, 700)
  const root = await mount(UiButtonFabGroup, {}, {
    default: () => [
      h(UiButton, { text: 'Create', loading: true, customClass: 'btn-fab fab-mobile' }, { icon })
    ]
  })
  // It scales in from nothing
  await expect.poll(() => get(root, '.btn-fab').getBoundingClientRect().width).toBeGreaterThan(50)
  const button = get(root, '.btn-fab').getBoundingClientRect()
  const spinner = get(root, '.icon-spinner').getBoundingClientRect()
  expect(isShown(root, '.btn-fab > span:not(.icon-spinner-stack)')).toBe(false)
  expect(spinner.width).toBeGreaterThan(0)
  expect(spinner.left + spinner.width / 2).toBeCloseTo(button.left + button.width / 2, 0)
  expect(button.width).toBeCloseTo(button.height, 0)
})
