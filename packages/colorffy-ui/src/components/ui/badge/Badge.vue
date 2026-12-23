<script setup lang="ts">
import type { IBadgeProps } from '@/types/badge'
import { computed } from 'vue'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<IBadgeProps>(), {
  text: undefined,
  variant: 'filled',
  color: null,
  iconCode: null,
  size: undefined,
  pill: false,
  customClass: null,
  iconClass: null,
  iconStyle: null,
  dot: false,
  max: null,
  attached: false
})

/** Computed */
const variantClass = computed(() => {
  const { variant, color } = props
  if (!color || variant === 'outline' || variant === 'gradient') {
    return variant && `badge-${variant === 'filled'
      ? 'primary'
      : variant}`
  }

  const name = color === 'neutral'
    ? 'default'
    : color
  return variant?.startsWith('tonal')
    ? `badge-tonal tonal-${name}`
    : `badge-${name}`
})
const badgeClasses = computed(() => {
  const classes = []

  if (variantClass.value)
    classes.push(variantClass.value)

  if (props.size === 'sm')
    classes.push('badge-sm')

  if (props.pill)
    classes.push('badge-pill')

  if (props.dot)
    classes.push('badge-dot')

  if (props.attached)
    classes.push('badge-attached')

  if (props.customClass)
    classes.push(props.customClass)

  return classes
})
const displayText = computed(() => {
  if (props.max == null || !props.text)
    return props.text

  const numericValue = Number(props.text)

  if (!Number.isNaN(numericValue) && numericValue > props.max)
    return `${props.max}+`

  return props.text
})
</script>

<template>
  <span
    class="badge"
    :class="badgeClasses"
  >
    <UiIconMaterial
      v-if="iconCode && !dot"
      :icon-code="iconCode"
      :class="iconClass"
      :style="iconStyle"
    />
    <span v-if="text && !dot" v-text="displayText" />
  </span>
</template>
