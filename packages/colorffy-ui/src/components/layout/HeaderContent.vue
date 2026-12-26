<script setup lang="ts">
import type { IHeaderContentEmits, IHeaderContentProps } from '@/types/layout'
import { computed, useId, useSlots } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import UiBadge from '../ui/badge/Badge.vue'
import UiButtonTooltip from '../ui/button/ButtonTooltip.vue'
import UiIconMaterial from '../ui/icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<IHeaderContentProps>(), {
  as: 'h1',
  headline: null,
  title: null,
  subtitle: null,
  badge: null,
  size: 'sm',
  hideActionsWhenNarrow: false,
  backButton: false,
  viewTransitionName: null,
  containerClass: null
})

/** Emits */
const emit = defineEmits<IHeaderContentEmits>()

/** Slots */
const slots = useSlots()

/** Labels */
const l10n = useLabels('header')

/** Data */
const TITLE_SIZE_CLASSES: Record<string, string> = {
  'md': 'header-2xl',
  'lg': 'header-3xl',
  'xl': 'header-4xl',
  '2xl': 'header-5xl'
}
const generatedHeadingId = useId()
const headingId = computed(() => props.headingId ?? generatedHeadingId)

/** Computed */
const backText = computed(() => props.backButtonLabel ?? l10n.value.back)
const containerClasses = computed(() => [TITLE_SIZE_CLASSES[props.size ?? ''] ?? null, props.containerClass])
const viewTransitionClass = computed(() => (props.viewTransitionName ? 'header-vt' : null))
const titleStyle = computed(() => (props.viewTransitionName
  ? { viewTransitionName: props.viewTransitionName }
  : undefined))
const descriptionStyle = computed(() => (props.viewTransitionName
  ? { viewTransitionName: `${props.viewTransitionName}-description` }
  : undefined))

/** Methods */
function headerClasses() {
  return {
    'page-header-back': props.backButton,
    'page-header-actions': Boolean(slots.actions)
  }
}
function handleBackClick() {
  emit('back')
}
</script>

<template>
  <div
    class="header-container"
    :class="containerClasses"
  >
    <header class="header">
      <!-- Title -->
      <div
        class="header-title"
        :class="headerClasses()"
      >
        <!-- Back button -->
        <UiButtonTooltip
          v-if="backButton"
          variant="text"
          custom-class="text-neutral"
          icon icon-variant="compact"
          :tooltip-text="backText"
          :aria-label="backText"
          @click="handleBackClick"
        >
          <template #icon>
            <UiIconMaterial icon-code="&#xe5c4;" />
          </template>
        </UiButtonTooltip>

        <!-- Title and subtitle -->
        <div class="header-content">
          <p
            v-if="headline"
            class="caption text-primary"
          >
            {{ headline }}
          </p>

          <component
            :is="as"
            v-if="title"
            :id="headingId"
            class="text-title"
            :class="viewTransitionClass"
            :style="titleStyle"
          >
            {{ title }}
            <UiBadge v-if="badge" v-bind="badge" />
          </component>

          <p
            v-if="subtitle"
            class="text-description"
            :class="viewTransitionClass"
            :style="descriptionStyle"
          >
            {{ subtitle }}
          </p>
        </div>
      </div>

      <!-- Actions -->
      <div
        v-if="$slots.actions"
        class="header-actions"
        :class="{ 'page-header-actions-responsive': hideActionsWhenNarrow }"
        role="group"
        :aria-label="l10n.actions"
      >
        <slot name="actions" />
      </div>
    </header>
  </div>
</template>
