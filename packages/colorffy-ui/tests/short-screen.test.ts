import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import UiButtonMenu from '@/components/ui/button/ButtonMenu.vue'
import UiButtonMenuItem from '@/components/ui/button/ButtonMenuItem.vue'
import UiCombobox from '@/components/ui/input/Combobox.vue'
import UiInputDate from '@/components/ui/input/Date.vue'
import { get, mount } from './mount'

const OPTIONS = Array.from({ length: 20 }, (_, index) => ({ id: `${index}`, name: `Option ${index}` }))

async function expectOnScreen(selector: string) {
  await expect.poll(() => document.querySelector(selector)).not.toBeNull()
  const popup = get(document, selector)
  // It slides in
  await expect.poll(() => popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight + 1)
  expect(popup.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  expect(popup.clientHeight).toBeGreaterThan(80)
}

it.each([20, 160, 290])('fits the option list on a short screen, field at %ipx', async (top) => {
  await page.viewport(667, 375)
  const root = await mount({
    render: () => h('div', { style: `padding-block-start: ${top}px` }, [
      h(UiCombobox, {
        id: 'short',
        options: OPTIONS,
        optionLabel: 'name',
        optionValue: 'id'
      })
    ])
  })
  await userEvent.click(get(root, 'input'))
  await expectOnScreen('.listbox-popup')
})

it.each([
  [1200, 440],
  [667, 375]
])('fits the calendar on a %ix%i screen', async (width, height) => {
  await page.viewport(width, height)
  const root = await mount({
    render: () => h('div', { style: 'padding-block-start: 200px' }, [
      h(UiInputDate, { id: 'short-date', label: 'Date' })
    ])
  })
  await userEvent.click(get(root, 'button'))
  await expectOnScreen('.calendar-popup')
})

it('scrolls a menu longer than the screen', async () => {
  await page.viewport(667, 375)
  const root = await mount({
    render: () => h('div', { style: 'padding-block-start: 120px' }, [
      h(UiButtonMenu, { text: 'More' }, {
        menu: () => OPTIONS.map(option => h(UiButtonMenuItem, { itemText: option.name }))
      })
    ])
  })
  await userEvent.click(get(root, 'button'))
  await expectOnScreen('.v-popper__popper--shown .v-popper__inner')
})
