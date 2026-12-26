<script setup lang="ts">
import type { ISidebarDropdownProps } from '@/types/sidebar'
import { breakpointsBootstrapV5, useBreakpoints } from '@vueuse/core'
import { Dropdown as VDropdown } from 'floating-vue'
import { computed, ref } from 'vue'
import { useFloatingContainer } from '@/composables/useFloatingContainer'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<ISidebarDropdownProps>(), {
  title: '',
  subtitle: null,
  interactive: true,
  placement: 'bottom',
  customClass: ''
})

/** Slots */
defineSlots<{
  /** Menu items, rendered only when `interactive` */
  default?: () => unknown
  /** Logo or avatar before the title; stays visible in the rail */
  leading?: () => unknown
}>()

/** Data */
const isShown = ref(false)

/** Composables */
const floatingProps = useFloatingContainer()
const isPhone = useBreakpoints(breakpointsBootstrapV5).smaller('sm')

/** Computed */
// A phone has no room beside the open sidebar
const menuPlacement = computed(() => isPhone.value && /^(?:left|right)/.test(props.placement)
  ? 'bottom-start'
  : props.placement)
const contentClasses = computed(() => [
  'drawer-dropdown-content',
  {
    'dropdown-switcher': props.interactive
  },
  props.customClass
])

/** Methods */
function toggleDropdown() {
  isShown.value = !isShown.value
}
</script>

<template>
  <!-- With dropdown -->
  <VDropdown v-if="interactive" v-model:shown="isShown" class="d-flex flex-grow-1" v-bind="floatingProps" :placement="menuPlacement" auto-boundary-max-size>
    <!-- Trigger content -->
    <div
      :class="contentClasses"
      role="button"
      tabindex="0"
      aria-haspopup="menu"
      :aria-expanded="isShown"
      @keydown.enter.prevent="toggleDropdown"
      @keydown.space.prevent="toggleDropdown"
    >
      <span v-if="$slots.leading" class="drawer-dropdown-leading">
        <slot name="leading" />
      </span>
      <div class="drawer-dropdown-text">
        <p class="drawer-dropdown-title">
          {{ title }}
        </p>
        <p v-if="subtitle" class="drawer-dropdown-subtitle">
          {{ subtitle }}
        </p>
      </div>
      <UiIconMaterial icon-code="&#xe5d7;" class="drawer-dropdown-switcher-icon" />
    </div>

    <!-- Dropdown menu -->
    <template #popper>
      <ul>
        <slot />
      </ul>
    </template>
  </VDropdown>

  <!-- Without dropdown -->
  <div v-else :class="contentClasses">
    <span v-if="$slots.leading" class="drawer-dropdown-leading">
      <slot name="leading" />
    </span>
    <div class="drawer-dropdown-text">
      <p class="drawer-dropdown-title">
        {{ title }}
      </p>
      <p v-if="subtitle" class="drawer-dropdown-subtitle">
        {{ subtitle }}
      </p>
    </div>
  </div>
</template>
