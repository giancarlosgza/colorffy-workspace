import type { ClassValue, ThemeColor } from '@/types/shared'

export type BadgeClassName = ClassValue
export type BadgeVariant = 'filled' | 'tonal' | 'outline' | 'gradient' | (string & {})
export type BadgeSize = 'sm'

/**
 * Interface props for the Badge component.
 * Notes:
 * - `variant` picks the look and `color` the intent, as in Button and Avatar.
 * - Use `size` for scalable sizing ('sm').
 * - Use `pill` to enable fully rounded capsule style.
 */
export interface IBadgeProps {
  /**
   * Optional text of the badge. Can be a string or null.
   */
  text?: string | null

  /**
   * Look of the badge. Colors in this prop (`'success'`, `'tonal tonal-success'`)
   * still work but are deprecated: use `color`.
   * @default 'filled'
   */
  variant?: BadgeVariant

  /**
   * Color of the `filled` and `tonal` variants. A `filled` badge without one is
   * primary.
   */
  color?: ThemeColor | null

  /**
   * Optional icon of the badge. Can be a string or null.
   */
  iconCode?: string | null

  /**
   * Optional custom class for the icon within the badge. Accepts string, array, or object map.
   */
  iconClass?: BadgeClassName | null

  /**
   * Optional inline styles for the icon within the badge.
   */
  iconStyle?: string | Record<string, string | number> | null

  /**
   * Scalable size of the badge. Only 'sm' is supported.
   */
  size?: BadgeSize | (string & {})

  /**
   * Fully rounded capsule style.
   */
  pill?: boolean | null

  /**
   * Optional custom class for the badge. Accepts string, array, or object map.
   */
  customClass?: BadgeClassName | null

  /**
   * Renders a label-less notification dot instead of text/icon content.
   * Text and iconCode are ignored while dot is enabled.
   */
  dot?: boolean | null

  /**
   * Caps numeric text at this value, rendering `{max}+` when the numeric
   * text exceeds it (e.g. text="120" with max={99} renders "99+").
   * Only applies when `text` is a numeric string; ignored otherwise.
   */
  max?: number | null

  /**
   * Absolutely positions the badge on the top-end corner of the nearest
   * `.position-relative` ancestor, for overlay/notification use (e.g. on
   * avatars or icon buttons). The parent must set `position: relative`
   * (use the colorffy-css `.position-relative` utility).
   */
  attached?: boolean | null
}
