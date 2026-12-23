import type { Ref } from 'vue'
import type { IPopoverProps } from '@/types/popover'
import { onBeforeUnmount } from 'vue'
import { trackAnchor, VIEWPORT_GAP } from './useAnchoredPopup'

type Placement = Required<Pick<IPopoverProps, 'positionBlock' | 'positionInline'>>
type Box = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>
interface Size {
  width: number
  height: number
}

/** The side of the anchor and the left edge for a popover, flipped when it doesn't fit. */
export function resolvePopoverPlacement(anchor: Box, popover: Size, view: Size, { positionBlock, positionInline }: Placement) {
  const space = {
    top: anchor.top - VIEWPORT_GAP,
    bottom: view.height - anchor.bottom - VIEWPORT_GAP
  }
  const opposite = positionBlock === 'top'
    ? 'bottom'
    : 'top'
  const side = popover.height > space[positionBlock] && space[opposite] > space[positionBlock]
    ? opposite
    : positionBlock

  const limit = view.width - popover.width - VIEWPORT_GAP
  const fits = (left: number) => left >= VIEWPORT_GAP && left <= limit
  const edges = [anchor.left, anchor.right - popover.width]
  if (positionInline === 'right')
    edges.reverse()

  return {
    side,
    left: Math.max(Math.min(edges.find(fits) ?? edges[0], limit), VIEWPORT_GAP)
  }
}

/**
 * Places a native popover next to its `popovertarget` trigger in browsers without
 * CSS anchor positioning. Returns the handler for its `beforetoggle` event.
 */
export function usePopoverFallback(popover: Ref<HTMLElement | null>, props: IPopoverProps & Placement) {
  let frame = 0
  let stopTracking: (() => void) | null = null

  function findTrigger(panel: HTMLElement): HTMLElement | undefined {
    const triggers = document.querySelectorAll<HTMLElement>(`[popovertarget="${CSS.escape(props.id)}"]:not([popovertargetaction="hide"])`)
    return [...triggers].find(trigger => !panel.contains(trigger) && trigger.getClientRects().length > 0)
  }

  function reset(panel: HTMLElement): void {
    delete panel.dataset.placed
    for (const property of [
      'top',
      'bottom',
      'left',
      'width',
      'maxWidth'
    ] as const)
      panel.style[property] = ''
  }

  function place(panel: HTMLElement, trigger: HTMLElement): void {
    reset(panel)
    // The stylesheet centers it on phones
    if (window.matchMedia('(width < 768px)').matches)
      return

    const { style } = panel
    const anchor = trigger.getBoundingClientRect()
    const view = {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight
    }
    panel.dataset.placed = ''
    if (props.size) {
      style.maxWidth = 'none'
      style.width = props.size === 'lg'
        ? `max(30rem, ${anchor.width}px)`
        : `${anchor.width}px`
    }

    const offset = Number.parseFloat(getComputedStyle(panel).marginBlockStart) || 0
    const { side, left } = resolvePopoverPlacement(anchor, {
      width: panel.offsetWidth,
      height: panel.offsetHeight + offset
    }, view, props)
    style.left = `${left}px`
    style.top = side === 'bottom'
      ? `${anchor.bottom}px`
      : 'auto'
    style.bottom = side === 'top'
      ? `${view.height - anchor.top}px`
      : 'auto'
  }

  function stop(): void {
    cancelAnimationFrame(frame)
    stopTracking?.()
    stopTracking = null
  }

  function onBeforeToggle(event: Event): void {
    const panel = popover.value
    if (!panel || event.target !== panel)
      return

    stop()
    if ((event as ToggleEvent).newState !== 'open' || CSS.supports('anchor-name', '--a'))
      return

    // It has no size until it opens, and this still runs before the first paint
    frame = requestAnimationFrame(() => {
      const trigger = findTrigger(panel)
      if (!trigger) {
        reset(panel)
        return
      }
      place(panel, trigger)
      stopTracking = trackAnchor(trigger, panel, () => place(panel, trigger))
    })
  }

  onBeforeUnmount(stop)

  return { onBeforeToggle }
}
