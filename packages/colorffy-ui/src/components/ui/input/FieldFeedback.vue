<script setup lang="ts">
import { useLabels } from '@/composables/useColorffyConfig'

/** Interfaces */
interface Props {
  errorId?: string
  errorMessage?: string
  captionId?: string
  caption?: string | null
  optional?: boolean
}

/** Props */
defineProps<Props>()

/** Slots */
defineSlots<{
  default?: () => unknown
}>()

/** Labels */
const l10nCommon = useLabels('common')
</script>

<template>
  <!-- Error -->
  <p
    v-if="errorId"
    :id="errorId"
    class="invalid-feedback"
  >
    {{ errorMessage }}
  </p>

  <!-- Caption -->
  <p
    v-if="captionId"
    :id="captionId"
    class="caption form-caption text-muted mt-1"
  >
    <template v-if="optional">
      {{ l10nCommon.optional }}<template v-if="caption || $slots.default">
        ·
      </template>
    </template>
    <slot>{{ caption }}</slot>
  </p>
</template>
