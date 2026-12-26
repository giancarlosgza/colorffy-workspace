import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, reactive } from 'vue'
import UiNavbar from '@/components/ui/navbar/Navbar.vue'
import UiNavbarToggle from '@/components/ui/navbar/NavbarToggle.vue'
import UiSidebar from '@/components/ui/sidebar/Sidebar.vue'
import UiSidebarDropdown from '@/components/ui/sidebar/SidebarDropdown.vue'
import UiSidebarGroup from '@/components/ui/sidebar/SidebarGroup.vue'
import UiSidebarLink from '@/components/ui/sidebar/SidebarLink.vue'
import UiSidebarText from '@/components/ui/sidebar/SidebarText.vue'
import UiSidebarToggle from '@/components/ui/sidebar/SidebarToggle.vue'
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

it('centers the rail divider between the links', async () => {
  await page.viewport(1200, 700)
  const link = (text: string) => h(UiSidebarLink, { text, icon: '&#xe88a;', href: '#' })
  const root = await mount(UiSidebar, { rail: true }, {
    body: () => [
      h(UiSidebarGroup, null, () => link('Home')),
      h(UiSidebarGroup, { text: 'Favorites' }, () => link('Mobile app')),
      h(UiSidebarText, { text: 'More' }),
      link('Help')
    ]
  })
  const links = [
    ...root.querySelectorAll('.drawer-item')
  ].map(item => item.getBoundingClientRect())
  root.querySelectorAll('.drawer-text').forEach((text, index) => {
    const line = text.getBoundingClientRect().top + Number.parseFloat(getComputedStyle(text, '::after').top)
    expect(line - links[index].bottom).toBeCloseTo(links[index + 1].top - line, 0)
  })
})

it.each([true, false])('moves the toggle under the logo in the rail, bordered: %s', async (bordered) => {
  await page.viewport(1200, 700)
  const props = reactive({ bordered, rail: false })
  const onToggle = () => {
    props.rail = !props.rail
  }
  const root = await mount({
    render: () => h('div', { style: '--cffy-sidebar-duration: 0ms' }, h(UiSidebar, props, {
      header: () => [
        h(UiSidebarDropdown, { title: 'Acme', subtitle: 'Workspace' }, {
          leading: () => h('span', { class: 'logo', style: 'inline-size: 2.5rem; block-size: 2.5rem' })
        }),
        h(UiSidebarToggle, { collapsed: props.rail, onToggle })
      ],
      body: () => h(UiSidebarLink, { text: 'Home', icon: '&#xe88a;', href: '#' })
    }))
  })
  const box = (selector: string) => get(root, selector).getBoundingClientRect()
  const center = (selector: string) => box(selector).left + box(selector).width / 2
  const button = get(root, '.drawer-toggle button')

  expect(box('.drawer-toggle').left).toBeGreaterThanOrEqual(box('.drawer-dropdown-content').right)
  expect(button.getAttribute('aria-expanded')).toBe('true')

  button.focus()
  button.click()
  await expect.poll(() => box('.navigation-drawer').width).toBeLessThan(80)
  expect(Math.abs(center('.drawer-toggle') - center('.logo'))).toBeLessThan(1)
  expect(box('.drawer-toggle').top).toBeGreaterThanOrEqual(box('.logo').bottom)
  expect(box('.drawer-toggle').bottom).toBeLessThanOrEqual(box('.drawer-item').top)
  expect(getComputedStyle(button).visibility).toBe('visible')
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(button)
})

it.each([
  [1200, true],
  [800, false]
] as const)('shows one toggle at %ipx', async (width, inSidebar) => {
  await page.viewport(width, 700)
  const root = await mount({
    render: () => [
      h(UiSidebar, { open: true }, {
        header: () => [
          h('b', 'Acme'),
          h(UiSidebarToggle)
        ]
      }),
      h(UiNavbar, null, () => h(UiNavbarToggle, { mobileOnly: true }))
    ]
  })
  const isShown = (selector: string) => get(root, selector).getClientRects().length > 0
  expect(isShown('#sidebar-toggle')).toBe(inSidebar)
  expect(isShown('#sidebar-collapse')).toBe(!inSidebar)
})

it.each([375, 1000])('covers a sticky navbar with the drawer and its backdrop: %ipx', async (width) => {
  await page.viewport(width, 700)
  await mount({
    render: () => h('div', { style: 'block-size: 2000px' }, [
      h(UiSidebar, { open: true }),
      h(UiNavbar, { sticky: true, fluid: true }, () => 'Acme')
    ])
  })
  const at = (x: number) => document.elementFromPoint(x, 20)
  await expect.poll(() => at(100)?.closest('.navigation-drawer')).toBeTruthy()
  expect(at(width - 20)?.className).toContain('drawer-overlay')
})

it.each([
  [375, 'right-start', false],
  [375, 'right-end', true],
  [1200, 'right-start', false]
] as const)('keeps the dropdown menu on screen at %ipx: %s', async (width, placement, atBottom) => {
  await page.viewport(width, 700)
  const dropdown = () => h(UiSidebarDropdown, { title: 'Acme', placement }, () => h('li', { style: 'inline-size: 200px' }, 'Switch workspace'))
  const root = await mount({
    render: () => h(UiSidebar, { open: true }, {
      header: () => atBottom || dropdown(),
      body: () => 'Links',
      footer: () => atBottom && dropdown()
    })
  })
  const trigger = get(root, '[aria-haspopup="menu"]')
  trigger.click()
  await expect.poll(() => document.querySelector('.v-popper__popper--shown')).toBeTruthy()
  const popper = get(document.body, '.v-popper__popper--shown')
  await expect.poll(() => !popper.matches('.v-popper__popper--show-from') && popper.getAnimations().length === 0).toBe(true)
  const menu = popper.getBoundingClientRect()
  const button = trigger.getBoundingClientRect()
  expect(menu.left).toBeGreaterThanOrEqual(0)
  expect(menu.right).toBeLessThanOrEqual(width)
  expect(menu.bottom).toBeLessThanOrEqual(700)
  if (width > 576)
    expect(menu.left).toBeGreaterThanOrEqual(button.right)
  else if (atBottom)
    expect(menu.bottom).toBeLessThanOrEqual(button.top)
  else
    expect(menu.top).toBeGreaterThanOrEqual(button.bottom)
})

it.each(['compact', 'comfortable', 'spacious'])('lines the toggle up with the links: %s', async (density) => {
  await page.viewport(1200, 700)
  const root = await mount({
    render: () => [false, true].map(rail => h('div', { 'data-density': density }, [
      h(UiSidebar, { open: true, rail }, {
        header: () => [
          h('b', 'Acme'),
          h(UiSidebarToggle)
        ],
        body: () => h(UiSidebarGroup, () => h(UiSidebarLink, {
          text: 'Home',
          href: '#',
          icon: '&#xe88a;'
        }))
      })
    ]))
  })
  const [open, rail] = [
    ...root.querySelectorAll('.navigation-drawer')
  ]
  const box = (sidebar: Element | undefined, selector: string) => get(sidebar!, selector).getBoundingClientRect()
  const center = (rect: DOMRect) => rect.left + rect.width / 2
  const header = box(open, '.drawer-header')
  expect(box(open, '.drawer-toggle .btn').right).toBeCloseTo(header.right, 0)
  expect(box(open, '.drawer-toggle .btn').top + 18).toBeCloseTo(header.top + header.height / 2, 0)
  expect(center(box(rail, '.drawer-toggle .btn'))).toBeCloseTo(center(box(rail, '.drawer-item')), 0)
})

it('shows the arrow of a group without an icon in the rail', async () => {
  await page.viewport(1200, 700)
  const props = reactive({ rail: false })
  const root = await mount({
    render: () => h('div', { style: '--cffy-sidebar-duration: 0ms' }, h(UiSidebar, props, {
      body: () => h(UiSidebarGroup, { text: 'Workspace', collapsible: true }, () => h(UiSidebarLink, {
        text: 'Billing',
        icon: '&#xe870;',
        href: '#'
      }))
    }))
  })
  const header = get(root, '.drawer-item[role="button"]')
  const arrow = get(header, 'i')
  const label = get(header, 'span')
  expect(getComputedStyle(label).opacity).toBe('1')
  expect(arrow.getBoundingClientRect().left).toBeGreaterThan(label.getBoundingClientRect().right)
  props.rail = true
  await expect.poll(() => getComputedStyle(label).opacity).toBe('0')
  const box = header.getBoundingClientRect()
  const arrowBox = arrow.getBoundingClientRect()
  expect(box.right - arrowBox.right).toBeCloseTo(12, 0)
  expect(arrowBox.left).toBeGreaterThan(box.left)
  arrow.click()
  await expect.poll(() => root.querySelector('.drawer-group-content')).toBeNull()
})
