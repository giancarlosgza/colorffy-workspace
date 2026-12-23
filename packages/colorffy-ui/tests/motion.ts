import { cdp } from 'vitest/browser'

/** Where the running `translate` transition starts, as `[x, y]` pixels. */
export function startOf(element: Element | null): number[] | undefined {
  const move = element?.getAnimations().find(animation => (animation as CSSTransition).transitionProperty === 'translate')
  const start = (move?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]?.translate
  if (typeof start !== 'string')
    return undefined
  const [x = 0, y = 0] = start.split(' ').map(Number.parseFloat)
  return [x, y]
}

export async function setReducedMotion(value: 'reduce' | ''): Promise<void> {
  await (cdp() as unknown as { send: (method: string, params: object) => Promise<void> })
    .send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-reduced-motion', value }
      ]
    })
}
