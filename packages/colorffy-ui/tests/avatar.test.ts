import { expect, it } from 'vitest'
import { createSSRApp, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import UiAvatar from '@/components/ui/image/Avatar.vue'
import { get, mount } from './mount'

const PHOTO = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\'/%3E'
const BROKEN = 'data:image/png;base64,broken'

it.each([null, 'online'] as const)('shows the initials when the photo failed before hydration, status: %s', async (status) => {
  const props = { src: BROKEN, initials: 'GG', status }
  const host = document.createElement('div')
  host.innerHTML = await renderToString(createSSRApp(UiAvatar, props))
  document.body.append(host)
  await new Promise(resolve => get(host, 'img').addEventListener('error', resolve))

  const app = createSSRApp(UiAvatar, props)
  app.mount(host)
  await expect.poll(() => host.textContent?.trim()).toBe('GG')
  expect(host.querySelector('img')).toBeNull()
  app.unmount()
  host.remove()
})

it('tries a new photo after a failed one', async () => {
  const props = reactive({ src: BROKEN, initials: 'GG' })
  const root = await mount(UiAvatar, props)
  await expect.poll(() => root.querySelector('img')).toBeNull()

  props.src = PHOTO
  await expect.poll(() => root.querySelector('img')?.naturalWidth).toBe(32)
})

it('keeps a photo that is already loaded', async () => {
  const root = await mount(UiAvatar, { src: PHOTO, initials: 'GG' })
  await expect.poll(() => get<HTMLImageElement>(root, 'img').naturalWidth).toBe(32)
  expect(root.textContent?.trim()).toBe('')
})
