import { expect, it } from 'vitest'
import { h } from 'vue'
import UiAlert from '@/components/ui/alert/Alert.vue'
import UiAlertToast from '@/components/ui/alert/AlertToast.vue'
import UiIconMaterial from '@/components/ui/icon/Material.vue'
import UiIconTile from '@/components/ui/icon/Tile.vue'
import { get, mount } from './mount'

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const LONG_TEXT = 'The document you uploaded is missing a stamp, so export clearance is blocked until you upload it again.'
const icon = (root: ParentNode) => get(root, '.alert-content > i')

it('replaces the variant icon with the media slot', async () => {
  const custom = await mount(UiAlert, { variant: 'info', message: 'Saved' }, {
    media: () => [
      h(UiIconMaterial, { iconCode: '&#xe7f4;', class: 'bell' })
    ]
  })
  const standard = await mount(UiAlert, { variant: 'info', message: 'Saved' })
  expect(custom.querySelectorAll('.alert-content i')).toHaveLength(1)
  expect(icon(custom).classList).toContain('bell')
  expect(getComputedStyle(icon(custom)).color).toBe(getComputedStyle(icon(standard)).color)
  expect(getComputedStyle(icon(custom)).fontSize).toBe(getComputedStyle(icon(standard)).fontSize)
})

it.each(['banner', 'snackbar'] as const)('leaves the icon of a tile as it is in a %s', async (type) => {
  const tile = () => [
    h(UiIconTile, { iconCode: '&#xe7f4;', color: 'accent', size: 'sm' })
  ]
  const root = await mount(UiAlert, { type, variant: 'danger', message: 'Saved' }, { media: tile })
  const alone = await mount({ render: tile })
  const [inside, outside] = [root, alone].map(host => getComputedStyle(get(host, '.icon-tile i')))
  expect(inside.fontSize).toBe(outside.fontSize)
  expect(inside.color).toBe(outside.color)
})

it.each([300, 600])('keeps an image square next to a long message at %ipx', async (width) => {
  const root = await mount({
    render: () => h('div', { style: `inline-size: ${width}px` }, [
      h(UiAlert, { title: 'Clearance', message: LONG_TEXT, dismissible: true }, {
        media: () => [
          h('img', { src: PIXEL, alt: '' })
        ]
      })
    ])
  })
  const image = get(root, '.alert-content img').getBoundingClientRect()
  expect([image.width, image.height]).toEqual([40, 40])
  expect(get(root, '.alert-content').getBoundingClientRect().right).toBeLessThanOrEqual(get(root, '.alert').getBoundingClientRect().right)
})

it('passes the current variant to the media slot of a toast', async () => {
  let toast: InstanceType<typeof UiAlertToast> | null = null
  const root = await mount({
    render: () => h(UiAlertToast, {
      ref: (instance) => {
        toast = instance as typeof toast
      }
    }, {
      media: ({ variant }: { variant: string }) => h('b', { class: 'media' }, variant)
    })
  })
  toast!.showToast({ message: 'Failed', variant: 'danger' })
  await expect.poll(() => root.querySelector('.media')?.textContent).toBe('danger')
  expect(root.querySelector('.alert-content > i')).toBeNull()
})
