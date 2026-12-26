<script setup lang="ts">
import type { IAlertEmits, IAlertProps } from '@/types/alert'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<IAlertProps>(), {
  type: 'banner',
  variant: 'danger',
  critical: false,
  rounded: false,
  placement: 'bottom',
  size: undefined,
  customClass: undefined,
  dismissible: false,
  duration: undefined
})

/** Emits */
const emit = defineEmits<IAlertEmits>()

/** Labels */
const l10n = useLabels('alert')

/** Data */
const isVisible = ref<boolean>(true)
let hideTimer: ReturnType<typeof setTimeout> | null = null

/** Computed */
const closeText = computed(() => props.closeLabel ?? l10n.value.close)
const alertContainerClasses = computed(() => {
  const classes = []
  if (props.type === 'snackbar' && props.placement) {
    const p = props.placement.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
    classes.push(`placement-${p}`)
  }
  return classes
})
const alertClasses = computed(() => {
  const classes = []

  if (props.type)
    classes.push(`alert-${props.type}`)

  if (props.variant)
    classes.push(`${props.type}-${props.variant}`)

  if (props.size === 'sm')
    classes.push('alert-sm')

  if (props.critical)
    classes.push('alert-critical')

  if (props.rounded)
    classes.push('alert-rounded')

  if (props.customClass)
    classes.push(props.customClass)

  return classes
})

/** Methods */
function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}
function dismiss() {
  clearHideTimer()
  isVisible.value = false
  emit('dismiss')
}

/** Lifecycle */
onMounted(() => {
  if (props.duration && props.type !== 'snackbar')
    hideTimer = setTimeout(dismiss, props.duration)
})
onBeforeUnmount(() => {
  clearHideTimer()
})
</script>

<template>
  <div
    v-if="isVisible"
    class="alert-container"
    :class="alertContainerClasses"
  >
    <div
      class="alert"
      role="alert"
      :class="alertClasses"
    >
      <!-- Content -->
      <div class="alert-content">
        <!-- Media -->
        <slot name="media">
          <UiIconMaterial v-if="variant === 'success'" icon-code="&#xe86c;" />
          <UiIconMaterial v-else-if="variant === 'warning'" icon-code="&#xe002;" />
          <UiIconMaterial v-else-if="variant === 'default'" icon-code="&#xe88e;" />
          <UiIconMaterial v-else-if="variant === 'danger'" icon-code="&#xe160;" />
          <UiIconMaterial
            v-else-if="variant === 'primary' || variant === 'secondary' || variant === 'accent' || variant === 'neutral' || variant === 'info'"
            icon-code="&#xe88e;"
          />
        </slot>

        <!-- Text -->
        <div>
          <p
            v-if="title"
            class="alert-title"
          >
            {{ title }}
          </p>
          <p v-if="message">
            {{ message }}
          </p>
          <slot name="content" />
        </div>
      </div>

      <!-- Actions -->
      <div class="alert-actions">
        <slot name="actions" />
        <button
          v-if="dismissible"
          type="button"
          class="alert-close"
          :aria-label="closeText"
          @click="dismiss"
        >
          <UiIconMaterial icon-code="&#xe5cd;" />
        </button>
      </div>
    </div>
  </div>
</template>
