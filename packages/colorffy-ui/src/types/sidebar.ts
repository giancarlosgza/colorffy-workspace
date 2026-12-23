import type { INavbarToggleEmits, INavbarToggleProps } from '@/types/navbar'
import type { ClassValue, FloatingPlacement, IBaseLinkProps } from '@/types/shared'

export type SidebarClassName = ClassValue

/**
 * Interface props for the Sidebar (NavigationDrawer) component.
 */
export interface ISidebarProps {
  /**
   * Applies bordered variant (removes shadow, adds right border).
   */
  bordered?: boolean

  /**
   * Accessible label for the navigation landmark.
   * @default 'Main navigation', from the configured labels
   */
  ariaLabel?: string

  /**
   * Rail mode - shrinks the sidebar to the brand and the item icons, which keep
   * their position. Set the width with `--cffy-sidebar-rail-width`.
   * Applies the `.drawer-rail` class (primarily a desktop concern).
   */
  rail?: boolean

  /**
   * Responsive open state of the mobile drawer. Applies `.drawer-open` when
   * true and `.drawer-closed` when false. On desktop the drawer is always
   * visible, so this only drives the slide-in/out on small screens.
   */
  open?: boolean

  /**
   * Custom width of the sidebar.
   * Sets the `--cffy-sidebar-width` hook (default 16.25rem).
   * When null/undefined, uses the default CSS variable value.
   * @default null
   */
  width?: string | null

  /**
   * Optional custom CSS classes to apply to the sidebar container.
   */
  customClass?: SidebarClassName | null

  /**
   * Extra classes for the `.drawer-header` wrapper the `header` slot renders in.
   */
  headerClass?: SidebarClassName | null

  /**
   * Extra classes for the `.drawer-body` wrapper the `body` slot renders in.
   */
  bodyClass?: SidebarClassName | null

  /**
   * Extra classes for the `.drawer-footer` wrapper the `footer` slot renders in.
   */
  footerClass?: SidebarClassName | null
}

/**
 * Interface for the Sidebar (NavigationDrawer) component emits.
 */
export interface ISidebarEmits {
  /**
   * Emitted when the responsive open state changes (e.g. overlay dismiss),
   * enabling `v-model:open`. The `rail` (compact) state is parent-controlled
   * and one-way — the sidebar has no internal control that toggles it.
   */
  (e: 'update:open', value: boolean): void
}

/**
 * Interface props for the SidebarLink component.
 */
export interface ISidebarLinkProps extends IBaseLinkProps {
  /**
   * Optional ID for the link element.
   */
  id?: string

  /**
   * Tooltip text shown on hover.
   */
  tooltipText?: string

  /**
   * Tooltip placement position.
   * @default 'right'
   */
  tooltipPlacement?: FloatingPlacement

  /**
   * Marks as child/nested link (applies .drawer-item-child class with indentation).
   */
  child?: boolean

  /**
   * ARIA labelledby attribute for accessibility.
   */
  ariaLabelledby?: string
}

/**
 * Interface props for the SidebarDropdown component.
 * A dropdown component for sidebar header/footer with title, subtitle, and menu.
 */
export interface ISidebarDropdownProps {
  /**
   * Main title text displayed in the dropdown trigger.
   */
  title?: string

  /**
   * Optional subtitle text displayed below the title.
   */
  subtitle?: string | null

  /**
   * Enable interactive dropdown menu.
   * When false, renders the title and subtitle as a static label and
   * ignores the default slot, so menu items passed to it never show.
   * @default true
   */
  interactive?: boolean

  /**
   * Dropdown menu placement position.
   * Only applies when interactive is true. A `left` or `right` placement
   * opens below or above the trigger on phones.
   * @default 'bottom'
   */
  placement?: FloatingPlacement

  /**
   * Optional custom CSS classes to apply to the dropdown content.
   */
  customClass?: string | null
}

/**
 * Interface props for the SidebarToggle component.
 * A `UiNavbarToggle` for the sidebar's `header` slot, hidden below 1024px.
 */
export interface ISidebarToggleProps extends Omit<INavbarToggleProps, 'id' | 'showToggleButton' | 'mobileOnly'> {
  /**
   * Optional id for the toggle button.
   * @default 'sidebar-toggle'
   */
  id?: string
}

/**
 * Interface for the SidebarToggle component emits.
 */
export type ISidebarToggleEmits = INavbarToggleEmits

/**
 * Interface props for the SidebarText component.
 */
export interface ISidebarTextProps {
  /**
   * Text context to display.
   */
  text?: string

  /**
   * Optional custom CSS class for the text element.
   */
  customClass?: string | null
}

/**
 * Interface props for the SidebarGroup component.
 * Groups sidebar links together with an optional label.
 */
export interface ISidebarGroupProps {
  /**
   * Optional group label/text displayed above the grouped links.
   */
  text?: string

  /**
   * Optional Material icon code for the group header.
   * Only displayed when collapsible is true.
   * Without one, the arrow takes its place in the rail.
   * @default null
   */
  icon?: string | null

  /**
   * Tooltip text shown on hover and focus, to name the group in the rail.
   * Only applies when collapsible is true.
   */
  tooltipText?: string

  /**
   * Tooltip placement position.
   * @default 'right'
   */
  tooltipPlacement?: FloatingPlacement

  /**
   * Enable collapsible behavior with expand/collapse functionality.
   * When true, the group label becomes a clickable trigger with an arrow icon.
   * @default false
   */
  collapsible?: boolean

  /**
   * Default open state for collapsible groups.
   * Only applies when collapsible is true.
   * @default true
   */
  defaultOpen?: boolean

  /**
   * Optional custom CSS classes to apply to the group container.
   */
  customClass?: SidebarClassName | null
}
