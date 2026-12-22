<script setup lang="ts">
import type { ISidebarGroupProps } from '@/types/sidebar'
import { Tooltip as VTooltip } from 'floating-vue'
import { ref, useId } from 'vue'
import { useFloatingContainer } from '@/composables/useFloatingContainer'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<ISidebarGroupProps>(), {
  text: '',
  icon: null,
  tooltipText: '',
  tooltipPlacement: 'right',
  collapsible: false,
  defaultOpen: true,
  customClass: ''
})

/** Data */
const isOpen = ref(props.defaultOpen)
const contentId = useId()
const tooltipId = useId()

/** Composables */
const floatingProps = useFloatingContainer()

/** Methods */
function toggleGroup() {
  if (props.collapsible) {
    isOpen.value = !isOpen.value
  }
}
</script>

<template>
  <div class="drawer-group" :class="[customClass]">
    <!-- Collapsible header with tooltip -->
    <VTooltip
      v-if="collapsible && text && tooltipText"
      v-bind="floatingProps"
      :aria-id="tooltipId"
      class="d-inline-block"
      :placement="tooltipPlacement"
    >
      <div
        class="drawer-item"
        role="button"
        tabindex="0"
        :aria-expanded="isOpen"
        :aria-controls="contentId"
        @click="toggleGroup"
        @keydown.enter.prevent="toggleGroup"
        @keydown.space.prevent="toggleGroup"
      >
        <UiIconMaterial v-if="icon" :icon-code="icon" decorative />
        <span>{{ text }}</span>
        <UiIconMaterial icon-code="&#xe313;" decorative :class="{ 'rotate-180': isOpen }" />
      </div>

      <template #popper>
        {{ tooltipText }}
      </template>
    </VTooltip>

    <!-- Collapsible header -->
    <div
      v-else-if="collapsible && text"
      class="drawer-item"
      role="button"
      tabindex="0"
      :aria-expanded="isOpen"
      :aria-controls="contentId"
      @click="toggleGroup"
      @keydown.enter.prevent="toggleGroup"
      @keydown.space.prevent="toggleGroup"
    >
      <UiIconMaterial v-if="icon" :icon-code="icon" decorative />
      <span>{{ text }}</span>
      <UiIconMaterial icon-code="&#xe313;" decorative :class="{ 'rotate-180': isOpen }" />
    </div>

    <!-- Non-collapsible label -->
    <p v-else-if="text" class="drawer-text">
      {{ text }}
    </p>

    <!-- Group content -->
    <Transition name="drawer-group">
      <div
        v-if="!collapsible || isOpen"
        :id="contentId"
        class="drawer-group-content"
      >
        <slot />
      </div>
    </Transition>
  </div>
</template>
