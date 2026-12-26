import type { Ref } from 'vue'
import type { IDialogProps } from '@/types/dialog'
import { ref } from 'vue'

type DismissProps = Pick<IDialogProps, 'closeOnClickOutside' | 'closeOnEsc'>

/** Closes a dialog on a click outside or Esc, or marks it as blocked for a moment when its props don't allow it. */
export function useDialogDismiss(dialog: Ref<HTMLDialogElement | null>, props: DismissProps) {
  const isBlocked = ref(false)

  function hasOpenPopover() {
    return CSS.supports('selector(:popover-open)') && !!dialog.value?.querySelector('[popover="auto"]:popover-open')
  }
  function onOutsideClick(event: Event) {
    if (!dialog.value?.open)
      return
    if (props.closeOnClickOutside)
      dialog.value.close()
    // The backdrop reports the dialog as its target, unlike another dialog or a toast on top
    else if (event.target === dialog.value)
      isBlocked.value = true
  }
  // Chrome closes a dialog on the second Esc even if `cancel` is prevented, so this stops the key first
  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || props.closeOnEsc || event.defaultPrevented)
      return
    if ((event.target as Element).closest('dialog') !== dialog.value || hasOpenPopover())
      return
    event.preventDefault()
    isBlocked.value = true
  }
  // The back gesture on Android
  function onCancel(event: Event) {
    if (props.closeOnEsc)
      return
    event.preventDefault()
    isBlocked.value = true
  }
  function clearBlocked() {
    isBlocked.value = false
  }

  return {
    isBlocked,
    onOutsideClick,
    onKeydown,
    onCancel,
    clearBlocked
  }
}
