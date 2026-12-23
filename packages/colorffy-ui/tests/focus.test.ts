import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import UiButton from '@/components/ui/button/Button.vue'
import { get, mount } from './mount'

it.each([
  'filled',
  'tonal',
  'outline',
  'text'
] as const)('highlights a %s button on keyboard focus, not after a click', async (variant) => {
  const root = await mount({
    render: () => h('div', { style: '--cffy-btn-duration: 0ms; padding: 40px' }, [
      h('a', { href: '#', id: 'before' }, 'Before'),
      h(UiButton, { text: 'Save', variant, color: 'primary' }),
      h('p', { id: 'away', style: 'margin-top: 80px' }, 'Away')
    ])
  })
  const button = get(root, 'button')
  const background = () => getComputedStyle(button).backgroundColor
  await userEvent.hover(page.elementLocator(get(root, '#away')))
  const rest = background()

  await userEvent.click(page.elementLocator(button))
  await userEvent.hover(page.elementLocator(get(root, '#away')))
  expect(document.activeElement).toBe(button)
  await expect.poll(background).toBe(rest)

  get(root, '#before').focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(button)
  await expect.poll(background).not.toBe(rest)
})
