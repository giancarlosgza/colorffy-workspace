<script setup lang="ts">
import type { IIconTileProps } from '@/types/icon'
import { computed } from 'vue'
import UiIconMaterial from './Material.vue'

/** Props */
const props = withDefaults(defineProps<IIconTileProps>(), {
  iconCode: null,
  variant: 'tonal',
  color: 'primary',
  size: 'md',
  rounded: false,
  decorative: true,
  ariaLabel: null
})

/** Computed */
const tileClasses = computed(() => ({
  [`icon-tile-${props.variant}`]: props.variant !== 'tonal',
  [`icon-tile-${props.color}`]: props.color !== 'primary' && props.variant !== 'outline',
  [`icon-tile-${props.size}`]: props.size !== 'md',
  'icon-tile-rounded': props.rounded
}))
</script>

<template>
  <span class="icon-tile" :class="tileClasses">
    <slot>
      <UiIconMaterial
        v-if="iconCode"
        :icon-code="iconCode"
        :decorative="decorative"
        :aria-label="ariaLabel"
      />
    </slot>
  </span>
</template>
