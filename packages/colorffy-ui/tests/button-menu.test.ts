import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import UiButtonMenu from '@/components/ui/button/ButtonMenu.vue'
import UiNavbar from '@/components/ui/navbar/Navbar.vue'
import UiSidebar from '@/components/ui/sidebar/Sidebar.vue'
import { get, mount } from './mount'

it.each(['page', 'navbar', 'drawer'])('covers the navbar and drawer with the mobile sheet: %s', async (place) => {
  await page.viewport(375, 700)
  const menu = (inPlace: string) => inPlace === place
    ? h(UiButtonMenu, { text: 'Menu', isMobile: true }, {
        menu: () => h('li', 'Item')
      })
    : undefined
  const root = await mount({
    render: () => h('div', { style: 'block-size: 2000px' }, [
      h(UiSidebar, { open: place === 'drawer' }, {
        body: () => menu('drawer')
      }),
      h(UiNavbar, { sticky: true, fluid: true }, () => menu('navbar')),
      menu('page')
    ])
  })
  get(root, '[aria-haspopup="menu"]').click()
  await expect.poll(() => document.elementFromPoint(187, 20)?.closest('.v-popper__popper--no-positioning')).toBeTruthy()
})
