import type { ClassValue } from '@/types/shared'

export type DialogClassName = ClassValue
export type DialogMode = 'modal' | 'side-sheet' | 'headless'
export type DialogSize = 'sm' | 'md' | 'lg' | 'fullscreen'
export type DialogVariant = 'danger' | 'warning' | 'success' | 'primary'

/**
 * Interface props for the Dialog component
 * Notes:
 * - Keep existing flags for backward compatibility.
 * - New additive prop `mode` is preferred going forward.
 */
export interface IDialogProps {
  /**
   * Optional dialogModal property of the Dialog component.
   * Can be a boolean indicating if the dialog is modal or not, or null.
   * @default true
   */
  showAsModal?: boolean | null

  /**
   * Dialog shape: a centered modal, a side sheet, or `headless`, whose
   * header lays out a tinted icon beside the title.
   */
  mode?: DialogMode

  /**
   * Preferred size for the Dialog component.
   * Controls the dialog dimensions ('sm' | 'md' | 'lg' | 'fullscreen').
   */
  size?: DialogSize | null

  /**
   * Title shown in the dialog header when the `header` slot is empty.
   */
  title?: string | null

  /**
   * Message shown in the dialog body when the `body` slot is empty.
   */
  message?: string | null

  /**
   * Optional label for the primary confirm action (used by confirm-style dialogs).
   * @default 'Delete', from the configured labels
   */
  confirmLabel?: string | null

  /**
   * Visual intent of the dialog; may affect colors and icons in specific implementations.
   * @default 'danger'
   */
  variant?: DialogVariant | null

  /**
   * When false, a click outside doesn't close the dialog: it pulses once instead.
   * @default true
   */
  closeOnClickOutside?: boolean

  /**
   * When false, Esc doesn't close the dialog: it pulses once instead. Give the
   * dialog a visible button that closes it.
   * @default true
   */
  closeOnEsc?: boolean

  /**
   * Blurs the page behind the dialog. `--cffy-dialog-backdrop-blur` sets how much.
   * @default false
   */
  backdropBlur?: boolean

  /**
   * Optional custom class for the dialog root.
   */
  customClass?: DialogClassName | null

  /**
   * Optional custom class for the dialog body element.
   */
  bodyDialogClass?: DialogClassName | null
}

export interface IDialogDisplay {
  /**
   * Open the dialog function
   */
  showDialog: () => void

  /**
   * Close the dialog function
   */
  closeDialog: () => void
}

/**
 * Interface emits for the Modal/Dialog component.
 */
export interface IDialogEmits {
  /**
   * Emitted whenever the dialog closes: `closeDialog()`, a click outside, or Esc.
   */
  (e: 'close'): void
}

/**
 * Interface props for the ConfirmModal component.
 */
export interface IConfirmModalProps extends IDialogProps {
  /**
   * When true, shows a loading state in the confirm button.
   * @default false
   */
  isLoading?: boolean

  /**
   * Text beside the spinner of the confirm button while loading. With a custom
   * `confirmLabel` and no `loadingLabel`, only the spinner shows.
   * @default 'Deleting...', from the configured labels
   */
  loadingLabel?: string

  /**
   * Text for the cancel button.
   * @default 'Cancel', from the configured labels
   */
  cancelLabel?: string
}

/**
 * Interface emits for the ConfirmModal component.
 */
export interface IConfirmModalEmits {
  /**
   * Emitted when the confirm button is clicked.
   */
  (e: 'confirm'): void

  /**
   * Emitted whenever the dialog closes: cancel button, click outside, Esc or `closeDialog()`.
   */
  (e: 'close'): void
}
