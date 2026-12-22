<script setup lang="ts">
import type { StyleValue } from 'vue'
import { computed } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'

/** Interfaces */
interface IBaseSkeletonProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'thumbnail' | 'ai-generation' | 'shimmer'
  customClass?: string | string[] | null
  skeletonStyles?: StyleValue
  width?: string | number
  height?: string | number
  rounded?: boolean
  role?: string
  ariaLabel?: string
  ariaLive?: 'off' | 'polite' | 'assertive'
}

/** Props */
const props = withDefaults(defineProps<IBaseSkeletonProps>(), {
  size: 'md',
  variant: 'default',
  customClass: null,
  skeletonStyles: null,
  width: undefined,
  height: undefined,
  rounded: false,
  role: 'status',
  ariaLive: 'polite'
})

/** Labels */
const l10n = useLabels('loading')

/** Computed */
const skeletonClasses = computed<(string | string[])[]>(() => {
  const classes: (string | string[])[] = ['skeleton']

  if (props.size) {
    classes.push(`skeleton-${props.size}`)
  }

  if (props.variant && props.variant !== 'default') {
    if (props.variant === 'thumbnail') {
      classes.push('skeleton-thumbnail')
    } else {
      classes.push(`skeleton-${props.variant}`)
    }
  }

  if (props.rounded) {
    classes.push('rounded-pill')
  }

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})
const skeletonStyles = computed(() => {
  const styles: Record<string, string> = {}

  if (props.width) {
    styles.width = typeof props.width === 'number'
      ? `${props.width}px`
      : props.width
  }

  if (props.height) {
    styles.height = typeof props.height === 'number'
      ? `${props.height}px`
      : props.height
  }

  if (props.skeletonStyles) {
    if (typeof props.skeletonStyles === 'string') {
      return [styles, props.skeletonStyles]
    } else {
      return {
        ...styles,
        ...props.skeletonStyles
      }
    }
  }

  return styles
})
const ariaAttributes = computed(() => {
  const attributes: Record<string, string> = {}

  if (props.role)
    attributes.role = props.role
  const label = props.ariaLabel ?? l10n.value.content
  if (label)
    attributes['aria-label'] = label
  if (props.ariaLive && props.ariaLive !== 'off')
    attributes['aria-live'] = props.ariaLive

  return attributes
})
</script>

<template>
  <div
    :class="skeletonClasses"
    :style="skeletonStyles"
    v-bind="ariaAttributes"
  />
</template>
