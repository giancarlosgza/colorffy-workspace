import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import UiSubheadingContent from '@/components/layout/SubheadingContent.vue'
import UiButton from '@/components/ui/button/Button.vue'
import { get, mount } from './mount'

function actions() {
  return [
    h(UiButton, { text: 'All tasks', variant: 'text' })
  ]
}
const middle = (top: number, bottom: number) => (top + bottom) / 2
const height = (root: ParentNode) => get(root, '.subheading-content').getBoundingClientRect().height

describe('subheading actions', () => {
  it.each([
    { gutter: 'md' },
    { gutter: 'sm' },
    { gutter: 'none' },
    { gutter: 'md', subtitle: 'Due this week' }
  ])('line up with the text: %o', async (props) => {
    const root = await mount(UiSubheadingContent, { title: 'My tasks', ...props }, { actions })
    const button = get(root, '.btn').getBoundingClientRect()
    const title = get(root, 'h3').getBoundingClientRect()
    const last = get(root, '.subheading-content > div > :last-child').getBoundingClientRect()
    expect(middle(button.top, button.bottom)).toBeCloseTo(middle(title.top, last.bottom), 0)
  })

  it('keep the height of the row with the default gutter on a wide screen', async () => {
    await page.viewport(1280, 800)
    const props = { title: 'My tasks' }
    expect(height(await mount(UiSubheadingContent, props, { actions }))).toBe(height(await mount(UiSubheadingContent, props)))
  })

  it('stay inside the row without a gutter', async () => {
    const root = await mount(UiSubheadingContent, { title: 'My tasks', gutter: 'none' }, { actions })
    expect(get(root, '.btn').getBoundingClientRect().bottom).toBeLessThanOrEqual(get(root, '.subheading-content').getBoundingClientRect().bottom)
  })

  it('add no space without a title', async () => {
    const root = await mount(UiSubheadingContent, {}, { actions })
    expect(height(root)).toBe(get(root, '.subheading-actions').getBoundingClientRect().height)
  })

  it.each([
    {
      labels: ['Hide done'],
      width: 330,
      below: false
    },
    {
      labels: ['Request a missing document', 'Approve every document'],
      width: 330,
      below: true
    },
    {
      labels: ['Request a missing document', 'Approve every document'],
      width: 700,
      below: false
    }
  ])('move below the text only when they would squeeze it: %o', async ({ labels, width, below }) => {
    const root = await mount({
      render: () => h('div', { style: `inline-size: ${width}px` }, [
        h(UiSubheadingContent, { title: 'Shared files', subtitle: 'A description long enough to need more than one line in a narrow row.' }, {
          actions: () => labels.map(text => h(UiButton, { text, variant: 'outline' }))
        })
      ])
    })
    const row = get(root, '.subheading-content')
    const text = get(row, ':scope > div').getBoundingClientRect()
    const button = get(root, '.btn').getBoundingClientRect()
    expect(button.top >= text.bottom).toBe(below)
    expect(text.width).toBeGreaterThanOrEqual(128)
    expect(row.scrollWidth).toBe(row.clientWidth)
  })

  it('keep the same space above and below when they are below the text', async () => {
    const root = await mount({
      render: () => h('div', { style: 'inline-size: 200px' }, [
        h(UiSubheadingContent, { title: 'My tasks' }, { actions })
      ])
    })
    const buttons = get(root, '.subheading-actions').getBoundingClientRect()
    expect(buttons.top - get(root, 'h3').getBoundingClientRect().bottom).toBeCloseTo(12, 0)
    expect(get(root, '.subheading-content').getBoundingClientRect().bottom - buttons.bottom).toBeCloseTo(12, 0)
  })

  it('leave no empty line without a title in a narrow row', async () => {
    const root = await mount({
      render: () => h('div', { style: 'inline-size: 200px' }, [
        h(UiSubheadingContent, {}, { actions })
      ])
    })
    expect(height(root)).toBe(get(root, '.subheading-actions').getBoundingClientRect().height)
  })

  it('only clear the space below the last text', async () => {
    const root = document.createElement('div')
    root.innerHTML = `<div class="subheading-content">
      <div><h3 class="text-subheading">Title</h3><p>One</p><p>Two</p></div>
      <div class="subheading-actions"><div><h4 class="text-subheading">Inside</h4><p>Text</p></div></div>
    </div>`
    document.body.append(root)
    const margins = [
      ...root.querySelectorAll('h3, h4, p')
    ].map(text => getComputedStyle(text).marginBottom)
    root.remove()
    expect(margins).toEqual(['8px', '16px', '0px', '8px', '16px'])
  })
})
