import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import UiHeaderContent from '@/components/layout/HeaderContent.vue'
import UiSubheadingContent from '@/components/layout/SubheadingContent.vue'
import { get, mount } from './mount'

const badge = { text: 'Beta', variant: 'tonal', color: 'info' }

describe.each([
  ['UiHeaderContent', UiHeaderContent, 'h1'],
  ['UiSubheadingContent', UiSubheadingContent, 'h3']
] as const)('badge of %s', (_, component, tag) => {
  it('sits in the heading and is read with the title', async () => {
    const heading = get(await mount(component, { title: 'Reports', badge }), tag)
    expect(heading.textContent?.trim().replace(/\s+/g, ' ')).toBe('Reports Beta')
    expect(get(heading, '.badge').className).toContain('tonal-info')
  })

  it('keeps the height of the title and follows its last word', async () => {
    const props = { title: 'A long title that needs a few lines in a narrow column', subtitle: 'Description' }
    const narrow = (extra = {}) => mount({
      render: () => h('div', { style: 'inline-size: 260px' }, [
        h(component, {
          ...props,
          ...extra
        })
      ])
    })
    const heading = get(await narrow({ badge }), tag)
    const plain = get(await narrow(), tag)
    const line = Number.parseFloat(getComputedStyle(plain).lineHeight)
    const extra = heading.getBoundingClientRect().height - plain.getBoundingClientRect().height
    expect([0, 1].some(lines => Math.abs(extra - lines * line) <= 1)).toBe(true)
    expect(get(heading, '.badge').getBoundingClientRect().right).toBeLessThanOrEqual(heading.parentElement!.getBoundingClientRect().right + 1)
  })

  it('renders nothing without it', async () => {
    expect((await mount(component, { title: 'Reports' })).querySelector('.badge')).toBeNull()
  })
})
