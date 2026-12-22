import type { App, Component, Slot } from 'vue'
import { createApp, h, nextTick } from 'vue'

type Props = Record<string, unknown>

const apps = new Set<{ app: App, host: HTMLElement }>()

/** Renders a component on the page. A `reactive()` props object updates it. */
export async function mount(component: Component, props: Props = {}, slots: Record<string, Slot> = {}, parent: Element = document.body) {
  const host = document.createElement('div')
  parent.append(host)
  const app = createApp({
    render: () => h(component, { ...props }, slots)
  })
  app.mount(host)
  apps.add({ app, host })
  await nextTick()
  return host
}

export function unmountAll() {
  apps.forEach(({ app, host }) => {
    app.unmount()
    host.remove()
  })
  apps.clear()
}

/** The first match, or a failure that names the selector. */
export function get<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector)
  if (!element)
    throw new Error(`Nothing matches ${selector}`)
  return element
}
