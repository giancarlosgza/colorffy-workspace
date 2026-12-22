import { expect, it } from 'vitest'
import { h } from 'vue'
import UiSidebarGroup from '@/components/ui/sidebar/SidebarGroup.vue'
import UiSidebarLink from '@/components/ui/sidebar/SidebarLink.vue'
import { get, mount } from './mount'

it('puts the id on the link', async () => {
  const root = await mount(UiSidebarLink, { id: 'home', text: 'Home', href: '/' })
  expect(get(root, 'a').id).toBe('home')
})

it('gives each tooltip its own id', async () => {
  const root = await mount({
    render: () => ['Home', 'Inbox'].map(text => h('div', [
      h(UiSidebarLink, { text, tooltipText: `Go to ${text}`, href: '#' })
    ]))
  })
  const ids: (string | null)[] = []
  for (const item of root.querySelectorAll(':scope > div')) {
    get(item, 'a').focus()
    await expect.poll(() => item.querySelector('[aria-describedby]')).not.toBeNull()
    ids.push(get(item, '[aria-describedby]').getAttribute('aria-describedby'))
  }
  expect(new Set(ids).size).toBe(2)
})

it('animates the height of a collapsible group', async () => {
  const root = await mount({
    render: () => h('nav', { class: 'navigation-drawer' }, h('div', { class: 'drawer-content' }, h('div', { class: 'drawer-body' }, h(
      UiSidebarGroup,
      { text: 'Workspace', icon: '&#xe8b8;', collapsible: true },
      () => ['Billing', 'Settings'].map(text => h(UiSidebarLink, { text, href: '#', child: true }))
    ))))
  })
  const header = get(root, '[role="button"]')
  const height = () => root.querySelector<HTMLElement>('.drawer-group-content')?.getBoundingClientRect().height ?? 0
  const full = height()
  const isBetween = () => height() > 0 && height() < full

  header.click()
  await expect.poll(isBetween, { interval: 10 }).toBe(true)
  await expect.poll(() => root.querySelector('.drawer-group-content')).toBeNull()
  expect(header.getAttribute('aria-expanded')).toBe('false')

  header.click()
  await expect.poll(isBetween, { interval: 10 }).toBe(true)
  await expect.poll(height).toBe(full)
})

it('keeps the rail dividers visible without a layout border', async () => {
  const host = await mount({
    render: () => h('nav', { class: 'navigation-drawer drawer-bordered', style: '--cffy-outline-layout: transparent' }, [
      h('div', { class: 'drawer-content' }, [
        h('div', { class: 'drawer-body' }, [
          h('p', { class: 'drawer-text' }, 'Group')
        ])
      ])
    ])
  })
  expect(getComputedStyle(get(host, 'nav')).borderRightColor).toBe('rgba(0, 0, 0, 0)')
  expect(getComputedStyle(get(host, '.drawer-text'), '::after').borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
})
