import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, reactive } from 'vue'
import UiHeaderContent from '@/components/layout/HeaderContent.vue'
import UiAlert from '@/components/ui/alert/Alert.vue'
import UiBadge from '@/components/ui/badge/Badge.vue'
import UiButton from '@/components/ui/button/Button.vue'
import UiChip from '@/components/ui/chip/Chip.vue'
import UiModal from '@/components/ui/dialog/Modal.vue'
import UiIconSvg from '@/components/ui/icon/Svg.vue'
import UiListGroup from '@/components/ui/list/ListGroup.vue'
import UiListItem from '@/components/ui/list/ListItem.vue'
import UiNavbar from '@/components/ui/navbar/Navbar.vue'
import UiNavbarAvatar from '@/components/ui/navbar/NavbarAvatar.vue'
import UiNavbarMobileMenu from '@/components/ui/navbar/NavbarMobileMenu.vue'
import UiNavbarTitle from '@/components/ui/navbar/NavbarTitle.vue'
import UiBreadcrumb from '@/components/ui/navigation/Breadcrumb.vue'
import UiNavigationBar from '@/components/ui/navigation/NavigationBar.vue'
import UiSidebar from '@/components/ui/sidebar/Sidebar.vue'
import UiSidebarDropdown from '@/components/ui/sidebar/SidebarDropdown.vue'
import UiSidebarLink from '@/components/ui/sidebar/SidebarLink.vue'
import UiSidebarToggle from '@/components/ui/sidebar/SidebarToggle.vue'
import UiStepper from '@/components/ui/stepper/Stepper.vue'
import UiTimeline from '@/components/ui/timeline/Timeline.vue'
import { get, mount } from './mount'

const LONG_NAME = 'International Logistics and Freight Forwarding Group'
const LONG_WORD = 'Rindfleischetikettierungsueberwachungsaufgabenuebertragungsgesetz'

const box = (root: ParentNode, selector: string) => get(root, selector).getBoundingClientRect()

it('keeps a long sidebar name clear of the toggle', async () => {
  await page.viewport(1200, 700)
  const root = await mount(UiSidebar, {}, {
    header: () => [
      h(UiSidebarDropdown, { title: LONG_NAME, subtitle: LONG_NAME }),
      h(UiSidebarToggle)
    ],
    footer: () => [
      h(UiSidebarDropdown, { title: LONG_NAME, subtitle: LONG_NAME })
    ]
  })
  const toggle = box(root, '.drawer-toggle')
  expect(box(root, '.drawer-header .drawer-dropdown-text').right).toBeLessThanOrEqual(toggle.left)
  expect(box(root, '.drawer-header .drawer-dropdown-switcher-icon').right).toBeLessThanOrEqual(toggle.left)
  expect(box(root, '.drawer-footer .drawer-dropdown-switcher-icon').right).toBeLessThanOrEqual(box(root, '.navigation-drawer').right)
})

it('wraps long words in sidebar links and lines up their badges', async () => {
  await page.viewport(1200, 700)
  const badge = (text: string) => () => [
    h(UiBadge, { text, size: 'sm', pill: true })
  ]
  const root = await mount(UiSidebar, {}, {
    body: () => [
      h(UiSidebarLink, { text: LONG_WORD, href: '#' }, {
        badge: badge('8')
      }),
      h(UiSidebarLink, { text: 'Fleet', href: '#' }, {
        badge: badge('12,840')
      })
    ]
  })
  const [long, short] = root.querySelectorAll<HTMLElement>('.drawer-item')
  expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth)
  expect(box(short, '.badge').right).toBeCloseTo(box(long, '.badge').right, 0)
})

it('shows the first letter of a link without an icon in the rail', async () => {
  await page.viewport(1200, 700)
  const root = await mount(UiSidebar, { rail: true }, {
    body: () => [
      h(UiSidebarLink, { text: 'Mediterranean', href: '#' })
    ]
  })
  const text = get(root, '.drawer-item span')
  expect(getComputedStyle(text).fontSize).toBe('0px')
  expect(getComputedStyle(text, '::first-letter').fontSize).not.toBe('0px')
  expect(text.scrollWidth).toBeLessThanOrEqual(16)
})

it('keeps pill badges at one height', async () => {
  const root = await mount({
    render: () => ['8', '48', '12,840'].map(text => h(UiBadge, { text, pill: true }))
  })
  const [one, two, many] = [
    ...root.querySelectorAll('.badge')
  ].map(badge => badge.getBoundingClientRect())
  expect(one.width).toBeCloseTo(one.height, 0)
  expect(two.height).toBe(one.height)
  expect(many.height).toBe(one.height)
  expect(many.width).toBeGreaterThan(many.height)
})

it.each([true, false])('shows all of a short badge in a menu item, pill: %s', async (pill) => {
  const root = await mount({
    render: () => h('span', { class: 'd-inline-flex' }, h(UiBadge, { text: '1,204', size: 'sm', pill }))
  })
  const text = get(root, '.badge > span')
  expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth)
})

it.each([
  { attached: true },
  { class: 'position-absolute top-0 right-0' }
])('shows all of a badge wider than the button under it: %o', async (props) => {
  const root = await mount({
    render: () => h('div', { class: 'position-relative', style: 'inline-size: 24px; block-size: 24px' }, [
      h(UiBadge, {
        text: '1000',
        max: 999,
        size: 'sm',
        pill: true,
        ...props
      })
    ])
  })
  const text = get(root, '.badge > span')
  expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth)
  expect(box(root, '.badge').width).toBeGreaterThan(24)
})

it('shortens a long breadcrumb before it reaches the avatar', async () => {
  await page.viewport(375, 700)
  const items = [
    'Orbit',
    LONG_NAME,
    LONG_NAME,
    'Cold chain'
  ].map(label => ({ label, to: '/' }))
  const root = await mount(UiNavbar, { fluid: true }, {
    default: () => [
      h(UiNavbarTitle, null, {
        title: () => [
          h(UiBreadcrumb, {
            items: [
              ...items,
              { label: LONG_NAME, current: true }
            ],
            structuredData: false
          })
        ]
      }),
      h(UiNavbarMobileMenu, null, () => h(UiNavbarAvatar, { initials: 'MG', size: 'sm' }))
    ]
  })
  const current = box(root, '.breadcrumb-current')
  expect(current.width).toBeGreaterThan(60)
  expect(current.right).toBeLessThanOrEqual(box(root, '.navbar-sm-avatar-wrapper').left)
})

it('fits lists, timelines, chips and badges in a narrow card', async () => {
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 260px' }, [
      h(UiListGroup, null, () => h(UiListItem, {
        title: LONG_WORD,
        text: LONG_WORD,
        icon: '&#xe873;',
        hasActions: true
      }, {
        'list-action': () => [
          h('button', 'Approve')
        ]
      })),
      h(UiTimeline, {
        items: [
          {
            id: '1',
            title: LONG_WORD,
            text: LONG_WORD,
            time: 'Oct 2'
          }
        ]
      }),
      h(UiChip, { text: LONG_WORD, closable: true }),
      h(UiBadge, { text: LONG_WORD, pill: true })
    ])
  })
  const card = get(root, 'div')
  expect(card.scrollWidth).toBeLessThanOrEqual(260)
  expect(box(card, '.chip-remove').right).toBeLessThan(box(card, '.btn-chip').right)
})

it('scrolls a crowded stepper to the current step', async () => {
  const steps = Array.from({ length: 8 }, (_, index) => ({ id: `${index}`, label: `Pharmaceutical step ${index}` }))
  const props = reactive({ steps, activeStep: '5' })
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 300px' }, h(UiStepper, props))
  })
  const isInView = () => {
    const list = box(root, '.stepper')
    const step = box(root, '.step-current .step-indicator')
    return step.left >= list.left && step.right <= list.right
  }
  expect(isInView()).toBe(true)
  props.activeStep = '0'
  await expect.poll(isInView).toBe(true)
})

it.each([1200, 375])('keeps the footer of a tall small modal inside at %ipx', async (width) => {
  await page.viewport(width, 500)
  const root = await mount({
    render: () => h(UiModal, { size: 'sm', title: 'Edit' }, {
      body: () => Array.from({ length: 40 }, () => h('p', 'Text')),
      footer: () => h('button', 'Save')
    })
  })
  const dialog = get<HTMLDialogElement>(root, 'dialog')
  dialog.showModal()
  await expect.poll(() => dialog.getAnimations().length).toBe(0)
  expect(box(dialog, '.dialog-footer').bottom).toBeLessThanOrEqual(dialog.getBoundingClientRect().bottom)
  expect(get(dialog, '.dialog-body').scrollHeight).toBeGreaterThan(get(dialog, '.dialog-body').clientHeight)
})

it('keeps navigation bar labels on one line', async () => {
  await page.viewport(375, 700)
  const root = await mount(UiNavigationBar, {
    items: [
      'Home',
      LONG_NAME,
      'Fleet',
      'Customs',
      'Settings'
    ].map((text, index) => ({
      id: `${index}`,
      to: '#',
      icon: '&#xe88a;',
      text
    }))
  })
  const [short, long] = [
    ...root.querySelectorAll('p')
  ].map(label => label.getBoundingClientRect())
  expect(long.height).toBe(short.height)
  expect(long.width).toBeLessThanOrEqual(375 / 5)
})

it('moves wide list actions below the text instead of squeezing it', async () => {
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 262px' }, [
      h(UiListGroup, null, () => h(UiListItem, { title: 'Review onboarding prototype', hasActions: true }, {
        'list-action': () => h(UiBadge, { text: 'Waiting for the customer' })
      }))
    ])
  })
  expect(box(root, '.list-item').width).toBeGreaterThan(200)
  expect(box(root, '.list-item-actions').top).toBeGreaterThanOrEqual(box(root, '.list-item').bottom)
  expect(box(root, '.list-item-actions').right).toBeLessThanOrEqual(box(root, '.list-group').right)
})

it.each(['icon', 'image'])('lines the moved list actions up with the text, media: %s', async (media) => {
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 314px' }, [
      h(UiListGroup, { size: 'md' }, () => h(UiListItem, {
        title: 'Google',
        text: 'You can sign in with your Google account.',
        hasActions: true,
        icon: media === 'icon'
          ? '&#xe88a;'
          : undefined,
        imageUrl: media === 'image'
          ? 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
          : undefined
      }, {
        'list-action': () => [
          h(UiButton, { text: 'Connected' }),
          h(UiButton, { text: 'Disconnect' })
        ]
      }))
    ])
  })
  expect(box(root, '.list-item-actions').top).toBeGreaterThanOrEqual(box(root, '.list-item').bottom)
  expect(box(root, '.list-item-actions .btn').left).toBeCloseTo(box(root, '.subtitle-1').left, 0)
})

it('gives a font icon and an SVG icon the same box in a list', async () => {
  const root = await mount(UiListGroup, { size: 'md' }, {
    default: () => [
      h(UiListItem, { title: 'Font', icon: '&#xe88a;' }),
      h(UiListItem, { title: 'SVG' }, {
        media: () => h('span', { class: 'list-item-icon-wrapper' }, [
          h(UiIconSvg, { content: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" /></svg>', size: 'xs' })
        ])
      })
    ]
  })
  const [font, svg] = [
    ...root.querySelectorAll('.list-item-icon-wrapper')
  ].map(item => item.getBoundingClientRect())
  expect(svg.width).toBeCloseTo(font.width, 0)
  expect(svg.height).toBeCloseTo(font.height, 0)
  const icon = box(root, '.icon-svg svg')
  expect(icon.left + icon.width / 2).toBeCloseTo(svg.left + svg.width / 2, 0)
})

it('keeps short list actions beside the text', async () => {
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 262px' }, [
      h(UiListGroup, null, () => h(UiListItem, { title: 'Review onboarding prototype', hasActions: true }, {
        'list-action': () => h(UiBadge, { text: 'High' })
      }))
    ])
  })
  expect(box(root, '.list-item-actions').left).toBeGreaterThanOrEqual(box(root, '.list-item').right)
})

it.each([300, 516, 900])('keeps the text of an alert readable next to two long actions at %ipx', async (width) => {
  const root = await mount({
    render: () => h('div', { style: `inline-size: ${width}px` }, [
      h(UiAlert, {
        variant: 'warning',
        title: 'Export clearance is blocked',
        message: LONG_WORD,
        dismissible: true
      }, {
        actions: () => [
          h(UiButton, { text: 'Upload a new certificate' }),
          h(UiButton, { text: 'Ask the customs broker for help' })
        ]
      })
    ])
  })
  expect(box(root, '.alert-title').width).toBeGreaterThan(150)
  expect(box(root, '.alert-title').height).toBeLessThan(60)
  expect(box(root, '.alert-actions').right).toBeLessThanOrEqual(box(root, '.alert').right)
})

it.each([
  {},
  { viewTransitionName: 'title' }
])('breaks a word longer than the page header', async (props) => {
  const root = await mount({
    render: () => h('div', { style: 'inline-size: 280px' }, [
      h(UiHeaderContent, { title: LONG_WORD, ...props })
    ])
  })
  expect(box(root, '.text-title').width).toBeLessThanOrEqual(280)
  expect(get(root, '.text-title').scrollWidth).toBeLessThanOrEqual(281)
})

it('keeps equal grid columns equal', async () => {
  const root = await mount({
    render: () => h('div', { class: 'd-grid grid-repeat-cols-2', style: 'inline-size: 200px' }, [
      h('p', LONG_WORD),
      h('p', 'Short')
    ])
  })
  const [first, second] = [
    ...root.querySelectorAll('p')
  ].map(item => item.getBoundingClientRect().width)
  expect(first).toBeCloseTo(second, 0)
})
