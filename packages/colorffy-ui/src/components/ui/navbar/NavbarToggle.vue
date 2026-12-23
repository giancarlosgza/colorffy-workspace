<script setup lang="ts">
import type { INavbarToggleEmits, INavbarToggleProps } from '@/types/navbar'
import { computed } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import UiButtonTooltip from '../button/ButtonTooltip.vue'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<INavbarToggleProps>(), {
  id: 'sidebar-collapse',
  collapsed: false,
  customClass: null,
  showToggleButton: false,
  mobileOnly: false
})

/** Emits */
defineEmits<INavbarToggleEmits>()

/** Labels */
const l10n = useLabels('navbar')

/** Computed */
const tooltipText = computed(() => (props.collapsed
  ? props.expandText ?? l10n.value.expand
  : props.collapseText ?? l10n.value.collapse))
const iconCode = computed(() => props.collapsed ? '&#xf7e4;' : '&#xe9e2;')
const toggleClasses = computed(() => [
  'sidebar-collapse-button',
  {
    'sidebar-collapse-visible-mobile': props.showToggleButton || props.mobileOnly,
    'sidebar-collapse-mobile-only': props.mobileOnly
  },
  props.customClass
])
</script>

<template>
  <UiButtonTooltip
    :id="id"
    variant="text"
    icon
    icon-variant="compact"
    custom-class="text-neutral"
    :class="toggleClasses"
    :tooltip-text="tooltipText"
    :aria-expanded="!collapsed"
    :aria-controls="controls"
    @click="$emit('toggle')"
  >
    <template #icon>
      <UiIconMaterial :icon-code="iconCode" />
    </template>
  </UiButtonTooltip>
</template>
