import type { Slot } from 'vue'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import UiAvatar from '@/components/ui/image/Avatar.vue'
import UiNavbar from '@/components/ui/navbar/Navbar.vue'
import UiNavbarAvatar from '@/components/ui/navbar/NavbarAvatar.vue'
import UiNavbarBrand from '@/components/ui/navbar/NavbarBrand.vue'
import UiNavbarCollapse from '@/components/ui/navbar/NavbarCollapse.vue'
import UiNavbarLink from '@/components/ui/navbar/NavbarLink.vue'
import UiNavbarMobileMenu from '@/components/ui/navbar/NavbarMobileMenu.vue'
import UiNavbarNav from '@/components/ui/navbar/NavbarNav.vue'
import UiNavbarTitle from '@/components/ui/navbar/NavbarTitle.vue'
import UiNavbarToggle from '@/components/ui/navbar/NavbarToggle.vue'
import UiBreadcrumb from '@/components/ui/navigation/Breadcrumb.vue'
import { get, mount } from './mount'

const LOGO = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\'/%3E'
const RouterLink = (props: { to: string }, { slots }: { slots: { default?: Slot } }) => h('a', { href: props.to }, slots.default?.())
RouterLink.props = ['to']

function mountPage(props: Record<string, unknown>) {
  return mount({
    render: () => h('div', { style: 'block-size: 3000px; --cffy-navbar-duration: 0ms; --cffy-navbar-stuck-bg-color: rgb(1, 2, 3)' }, h(UiNavbar, props, () => [
      h(UiNavbarTitle, { title: 'Dashboard' }, {
        brand: () => h(UiNavbarBrand, { text: 'Acme', initials: 'A', href: '/' })
      })
    ]))
  })
}

it.each(['', 'nav-transparent', 'nav-island'])('turns solid and shows the title once stuck: %s', async (customClass) => {
  await page.viewport(1200, 700)
  const root = await mountPage({ sticky: true, customClass })
  const bar = get(root, '.navbar')
  const title = get(root, '.page-title')
  await expect.poll(() => title.getBoundingClientRect().width).toBe(0)
  expect(getComputedStyle(bar).backgroundColor).not.toBe('rgb(1, 2, 3)')

  window.scrollTo(0, 400)
  await expect.poll(() => getComputedStyle(bar).backgroundColor).toBe('rgb(1, 2, 3)')
  await expect.poll(() => getComputedStyle(title).opacity).toBe('1')
  expect(title.getBoundingClientRect().width).toBeGreaterThan(40)
  window.scrollTo(0, 0)
})

it('always shows the title when it is not sticky', async () => {
  const root = await mountPage({})
  expect(getComputedStyle(get(root, '.page-title')).opacity).toBe('1')
  expect(getComputedStyle(get(root, '.page-title')).visibility).toBe('visible')
})

it('cuts a long title on mobile without shrinking the avatar', async () => {
  await page.viewport(375, 700)
  const root = await mount(UiNavbar, { fluid: true }, {
    default: () => [
      h(UiNavbarToggle, { showToggleButton: true }),
      h(UiNavbarTitle, { title: 'A very long page title that needs cutting' }, {
        brand: () => h(UiNavbarBrand, { text: 'Acme', href: '/' })
      }),
      h(UiNavbarMobileMenu, null, () => h(UiNavbarAvatar, { src: LOGO, size: 'sm' }))
    ]
  })
  expect(get(root, '.navbar-sm-avatar-wrapper img').getBoundingClientRect().width).toBe(32)
  expect(get(root, '.navbar').scrollWidth).toBeLessThanOrEqual(375)
})

it('centers the brand on mobile and fits a short title once stuck', async () => {
  await page.viewport(375, 700)
  const root = await mount({
    render: () => h('div', { style: 'block-size: 3000px' }, h(UiNavbar, { sticky: true, fluid: true }, () => [
      h(UiNavbarToggle, { showToggleButton: true }),
      h(UiNavbarTitle, { title: 'Settings' }, {
        brand: () => h(UiNavbarBrand, { text: 'Acme', initials: 'A', href: '/' })
      }),
      h(UiNavbarMobileMenu, null, () => h(UiNavbarAvatar, { src: LOGO, size: 'sm' }))
    ]))
  })
  const title = get(root, '.page-title')
  const offCenter = () => {
    const box = get(root, '.nav-title').getBoundingClientRect()
    return Math.abs(box.left + box.width / 2 - 375 / 2)
  }
  expect(offCenter()).toBeLessThan(10)

  window.scrollTo(0, 400)
  await expect.poll(() => getComputedStyle(title).opacity).toBe('1')
  expect(title.getBoundingClientRect().width).toBeGreaterThan(60)
  expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth)
  expect(offCenter()).toBeLessThan(10)
  window.scrollTo(0, 0)
})

it.each([375, 1000])('cuts a long breadcrumb without pushing the avatar: %ipx', async (width) => {
  await page.viewport(width, 700)
  const items = [
    { label: 'Projects', href: '/' },
    { label: 'A very long project name that needs cutting in a navbar, even on a laptop with several links beside it' }
  ]
  const root = await mount({
    render: () => h('div', { style: '--cffy-breadcrumb-current-max-width: none' }, h(UiNavbar, { fluid: true }, () => [
      h(UiNavbarToggle, { showToggleButton: true }),
      h(UiNavbarTitle, null, {
        title: () => h(UiBreadcrumb, { items, structuredData: false })
      }),
      h(UiNavbarMobileMenu, null, () => h(UiNavbarAvatar, { src: LOGO, size: 'sm' })),
      h(UiNavbarCollapse, null, () => h(UiNavbarNav, { position: 'end' }, () => [
        'Docs',
        'Pricing',
        'Changelog',
        'Support'
      ].map(text => h(UiNavbarLink, { text, href: '#' }))))
    ]))
  })
  const end = get(root, width < 992
    ? '.navbar-sm-avatar-wrapper'
    : '.navbar-collapse').getBoundingClientRect()
  const label = get(root, '.breadcrumb-current .breadcrumb-label')
  expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
  expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(end.left)
  expect(end.right).toBeLessThanOrEqual(width)
  expect(get(root, '.navbar').getBoundingClientRect().height).toBeLessThan(80)
})

it('lines up the breadcrumb links with the current page', async () => {
  const root = await mount(UiBreadcrumb, {
    items: [
      { label: 'Projects', href: '/', icon: '&#xe2c7;' },
      { label: 'Mobile app' }
    ],
    structuredData: false
  })
  const [link, current] = ['.breadcrumb-link', '.breadcrumb-current'].map(name => get(root, `${name} .breadcrumb-label`).getBoundingClientRect())
  expect([link?.top, link?.bottom]).toEqual([current?.top, current?.bottom])
})

it('draws a border that follows the layout token', async () => {
  const root = await mount(UiNavbar, { bordered: true, style: '--cffy-outline-layout: rgb(4, 5, 6)' })
  expect(getComputedStyle(get(root, '.navbar')).borderBottom).toBe('1px solid rgb(4, 5, 6)')
})

it.each([
  { initials: 'A' },
  { logo: LOGO }
])('puts the brand media in the link: %o', async (media) => {
  const root = await mount(UiNavbar, {}, {
    default: () => [
      h(UiNavbarBrand, { text: 'Acme', href: '/', ...media })
    ]
  })
  const link = get(root, '.navbar-logo')
  expect(link.querySelector('.initials-navbar, img')).not.toBeNull()
  expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
})

it('names a brand that is only a logo', async () => {
  const root = await mount(UiNavbarBrand, { logo: LOGO, href: '/' })
  expect(get(root, 'a').hasAttribute('aria-label')).toBe(false)
  expect(get<HTMLImageElement>(root, 'a img').alt).toBe('Brand logo')
})

it('keeps the brand media next to a custom link', async () => {
  const root = await mount(UiNavbarBrand, { text: 'Acme', initials: 'A' }, {
    link: () => [
      h('a', { href: '/' }, 'Custom')
    ]
  })
  expect(root.querySelectorAll('.initials-navbar')).toHaveLength(1)
  expect(root.querySelectorAll('a')).toHaveLength(1)
})

it('highlights an active link and skips a disabled one', async () => {
  await page.viewport(1200, 700)
  const root = await mount(UiNavbar, {}, {
    default: () => [
      h(UiNavbarCollapse, null, () => h(UiNavbarNav, null, () => [
        h(UiNavbarLink, { text: 'Docs', href: '#docs' }),
        h(UiNavbarLink, {
          text: 'Off',
          as: RouterLink,
          to: '#off',
          disabled: true
        }),
        h(UiNavbarLink, {
          text: 'Pricing',
          as: RouterLink,
          to: '#pricing',
          active: true
        })
      ]))
    ]
  })
  const [docs, off, pricing] = root.querySelectorAll<HTMLElement>('.nav-link')
  expect(getComputedStyle(pricing!).color).not.toBe(getComputedStyle(docs!).color)
  expect(off!.hasAttribute('href')).toBe(false)
  expect(off!.getAttribute('aria-disabled')).toBe('true')
  docs!.focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(pricing)
})

it('shows initials in the avatar until there is a photo', async () => {
  const initials = await mount(UiNavbarAvatar, { initials: 'GG', alt: 'Account' })
  expect(get(initials, '[role="button"]').getAttribute('aria-label')).toBe('Account')
  expect(get(initials, '.initials-avatar').textContent).toBe('GG')
  const photo = await mount(UiNavbarAvatar, { initials: 'GG', src: LOGO })
  expect(photo.querySelector('.initials-avatar')).toBeNull()
})

it('styles the avatar like UiAvatar', async () => {
  const props = {
    initials: 'GG',
    alt: 'Account',
    size: 'navbar',
    color: 'secondary',
    variant: 'filled',
    status: 'online',
    maskShape: 'gem'
  }
  const button = await mount(UiNavbarAvatar, props)
  const avatar = await mount(UiAvatar, props)
  expect(get(button, '[role="button"]').innerHTML).toBe(avatar.innerHTML)
})

it.each([
  {
    title: 'Home',
    groups: ['center', 'end'],
    slots: false
  },
  {
    title: 'Home',
    groups: ['center', 'end'],
    slots: true
  },
  {
    title: 'A very long page title that needs cutting before it reaches the search field in the middle',
    groups: ['center', 'end'],
    slots: false
  },
  {
    title: 'Home',
    groups: ['start', 'center', 'end'],
    slots: false
  }
] as const)('centers a group: %o', async ({ title, groups, slots }) => {
  await page.viewport(1000, 700)
  const items = (group: string) => h('li', { class: 'nav-item' }, group === 'end'
    ? 'Help, new and account'
    : group)
  const root = await mount(UiNavbar, { fluid: true }, {
    default: () => [
      h(UiNavbarTitle, { title }),
      slots
        ? h(UiNavbarCollapse, null, Object.fromEntries(groups.map(group => [
            group,
            () => items(group)
          ])))
        : h(UiNavbarCollapse, () => groups.map(position => h(UiNavbarNav, { position }, () => items(position))))
    ]
  })
  const rect = (selector: string) => get(root, selector).getBoundingClientRect()
  const container = get(root, '.container-fluid')
  const box = container.getBoundingClientRect()
  const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(container)
  const right = box.right - Number.parseFloat(paddingInlineEnd)
  const left = groups.length === 3
    ? rect('.nav-start').right
    : box.left + Number.parseFloat(paddingInlineStart)
  const center = rect('.nav-center')
  expect((center.left + center.right) / 2).toBeCloseTo((left + (groups.length === 3
    ? rect('.nav-end').left
    : right)) / 2, 0)
  expect(rect('.page-title').right).toBeLessThanOrEqual(center.left)
  expect(rect('.nav-end .nav-item').right).toBeCloseTo(right, 0)
  expect(rect('.navbar').height).toBeLessThan(90)
})

it('hides a centered group below 992px', async () => {
  await page.viewport(900, 700)
  const root = await mount(UiNavbar, { fluid: true }, {
    default: () => [
      h(UiNavbarTitle, { title: 'Home' }),
      h(UiNavbarCollapse, () => [
        h(UiNavbarNav, { position: 'center' }, () => h('li', 'Search')),
        h(UiNavbarNav, { position: 'end' }, () => h('li', 'Help'))
      ])
    ]
  })
  expect(get(root, '.nav-center').checkVisibility()).toBe(false)
})

it.each([
  { title: '', centered: false },
  {
    title: 'A very long page title that needs cutting '.repeat(4),
    centered: false
  },
  { title: '', centered: true }
])('gives a full-width panel its own line: %o', async ({ title, centered }) => {
  await page.viewport(1024, 700)
  const root = await mount(UiNavbar, {}, {
    default: () => [
      h(UiNavbarTitle, { title }, {
        brand: () => h(UiNavbarBrand, { text: 'Acme', href: '/' })
      }),
      h(UiNavbarCollapse, null, () => [
        centered && h(UiNavbarNav, { position: 'center' }, () => h('li', 'Search')),
        h(UiNavbarNav, { position: 'end' }, () => ['Docs', 'Pricing', 'Support'].map(text => h(UiNavbarLink, { text, href: '#' })))
      ]),
      h('div', { class: 'panel', style: 'flex: 0 1 100%; block-size: 40px' })
    ]
  })
  const row = get(root, '.navbar > :first-child')
  const { paddingLeft, paddingRight } = getComputedStyle(row)
  const brand = get(root, '.nav-title').getBoundingClientRect()
  const links = get(root, '.nav-end').getBoundingClientRect()
  const panel = get(root, '.panel').getBoundingClientRect()
  expect(panel.width).toBeCloseTo(row.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight), 0)
  expect(panel.top).toBeGreaterThanOrEqual(links.bottom)
  expect(brand.width).toBeGreaterThan(30)
  expect(brand.bottom).toBeGreaterThan(links.top)
  expect(brand.top).toBeLessThan(links.bottom)
})
