<script setup lang="ts">
import type { ISubheadingContentProps } from '@/types/layout'
import { computed } from 'vue'
import UiBadge from '../ui/badge/Badge.vue'

/** Props */
const props = withDefaults(defineProps<ISubheadingContentProps>(), {
  as: 'h3',
  title: null,
  subtitle: null,
  badge: null,
  gutter: 'md',
  customClass: null
})

/** Data */
const GUTTER_CLASSES: Record<string, string> = {
  none: 'subheading-m0',
  sm: 'subheading-m1'
}

/** Computed */
const headingClasses = computed(() => ['text-subheading', GUTTER_CLASSES[props.gutter ?? ''] ?? null])
</script>

<template>
  <div
    class="subheading-content"
    :class="customClass"
  >
    <div>
      <component
        :is="as"
        v-if="title"
        :class="headingClasses"
      >
        {{ title }}
        <UiBadge v-if="badge" size="sm" v-bind="badge" />
      </component>

      <p v-if="subtitle">
        {{ subtitle }}
      </p>
    </div>

    <div
      v-if="$slots.actions"
      class="subheading-actions"
    >
      <slot name="actions" />
    </div>
  </div>
</template>
