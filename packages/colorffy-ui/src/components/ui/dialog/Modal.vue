<script setup lang="ts">
import type { IDialogEmits, IDialogProps } from '@/types/dialog'
import { vOnClickOutside } from '@vueuse/components'
import { computed, ref } from 'vue'
import { useDialogDismiss } from '@/composables/useDialogDismiss'

/** Props */
const props = withDefaults(defineProps<IDialogProps>(), {
  showAsModal: true,
  closeOnClickOutside: true,
  closeOnEsc: true,
  backdropBlur: false,
  mode: undefined,
  size: undefined,
  customClass: null,
  bodyDialogClass: null
})

/** Emits */
const emit = defineEmits<IDialogEmits>()

/** Data */
const dialogRef = ref<HTMLDialogElement | null>(null)

/** Composables */
const {
  isBlocked,
  onOutsideClick,
  onKeydown,
  onCancel,
  clearBlocked
} = useDialogDismiss(dialogRef, props)

/** Computed */
const dialogClasses = computed(() => {
  const classes: (string | Record<string, boolean>)[] = []

  if (props.mode) {
    if (props.mode === 'side-sheet') {
      classes.push('dialog-side-sheet')
    } else if (props.mode === 'headless') {
      classes.push('dialog-modal dialog-headless')
    } else {
      classes.push('dialog-modal')
    }
  } else {
    classes.push('dialog-modal')
  }

  if (props.size) {
    if (props.size === 'sm')
      classes.push('dialog-sm')
    if (props.size === 'md')
      classes.push('dialog-md')
    if (props.size === 'lg')
      classes.push('dialog-lg')
    if (props.size === 'fullscreen')
      classes.push('dialog-fullscreen')
  }

  if (props.backdropBlur)
    classes.push('dialog-backdrop-blur')

  if (props.customClass) {
    if (Array.isArray(props.customClass))
      classes.push(...props.customClass)
    else
      classes.push(props.customClass)
  }

  return classes
})

/** Methods */
function showDialog() {
  if (dialogRef.value) {
    if (props.showAsModal)
      dialogRef.value.showModal()
    else
      dialogRef.value.show()
    // A hidden dialog can't scroll, so the reset runs once it shows
    dialogRef.value.querySelector('.dialog-body')?.scrollTo(0, 0)
    focusMarkedField(dialogRef.value)
  }
}
// Browsers only autofocus a focusable element, so this focuses the control inside a marked field
function focusMarkedField(dialog: HTMLDialogElement) {
  const marked = dialog.querySelector<HTMLElement>('[autofocus]')
  if (marked && !marked.contains(document.activeElement))
    marked.querySelector<HTMLElement>('input:not([type="hidden"]), select, textarea, button, [tabindex]:not([tabindex="-1"])')?.focus()
}
// The native close event emits `close`, so Esc reports it too
function closeDialog() {
  dialogRef.value?.close()
}

/** Expose */
defineExpose({
  showDialog,
  closeDialog
})
</script>

<template>
  <dialog
    ref="dialogRef"
    class="dialog"
    :class="[dialogClasses, { 'dialog-blocked': isBlocked }]"
    role="dialog"
    aria-modal="true"
    @close="emit('close')"
    @keydown="onKeydown"
    @cancel.self="onCancel"
    @animationend.self="clearBlocked"
    @animationcancel.self="clearBlocked"
  >
    <!-- Menus and tooltips opened from the dialog render outside this box -->
    <div
      v-on-click-outside="[onOutsideClick, { ignore: ['.v-popper__popper'] }]"
      class="dialog-content"
    >
      <div class="dialog-header">
        <slot name="header">
          <p
            v-if="title"
            class="dialog-title"
          >
            {{ title }}
          </p>
        </slot>
      </div>
      <div
        class="dialog-body"
        :class="props.bodyDialogClass"
      >
        <slot name="body">
          <p
            v-if="message"
            class="mb-0"
          >
            {{ message }}
          </p>
        </slot>
      </div>
      <div class="dialog-footer">
        <slot name="footer" />
      </div>
    </div>
  </dialog>
</template>
