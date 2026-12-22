<script setup lang="ts">
import type { IButtonEmits, IButtonProps } from '@/types/button'
import { computed } from 'vue'
import UiIconMaterial from '../icon/Material.vue'

/** Props */
const props = withDefaults(defineProps<IButtonProps>(), {
  id: '',
  title: '',
  text: '',
  variant: 'filled',
  color: '',
  size: '',
  icon: false,
  iconVariant: undefined,
  iconTrailing: false,
  disabled: false,
  loading: false,
  loadingText: null,
  customClass: '',
  rounded: false,
  fluid: false,
  type: 'button',
  to: '',
  href: '',
  as: 'a'
})

/** Emits */
const emit = defineEmits<IButtonEmits>()

/** Computed */
const visibleLoadingText = computed(() => (props.loading && !props.icon
  ? props.loadingText
  : null))
const buttonClasses = computed(() => {
  const classes = []

  if (props.variant) {
    classes.push(`btn-${props.variant}`)
    if (props.variant === 'filled' && props.color)
      classes.push(`filled-${props.color}`)
    else if (props.variant === 'tonal' && props.color)
      classes.push(`tonal-${props.color}`)
  }

  if (props.size) {
    let sizeClass

    if (props.size === 'sm') {
      sizeClass = 'btn-sm'
    } else if (props.size === 'lg') {
      sizeClass = 'btn-lg'
    } else if (props.size === 'md') {
      sizeClass = ''
    } else {
      sizeClass = props.size
    }

    if (sizeClass)
      classes.push(sizeClass)
  }

  if (props?.icon) {
    classes.push('btn-icon')
    if (props.iconVariant)
      classes.push(props.iconVariant)
  }

  if (props?.iconTrailing)
    classes.push('icon-trailing')

  if (props?.loading)
    classes.push('loading')

  if (visibleLoadingText.value)
    classes.push('loading-labeled')

  if (props?.rounded)
    classes.push('btn-rounded')

  if (props?.fluid)
    classes.push('btn-block')

  if (props.customClass)
    classes.push(props.customClass)

  return classes
})
const linkTarget = computed(() => props.to || props.href)
const routerComponent = computed(() => (props.as && props.as !== 'a'
  ? props.as
  : null))
const isExternalLink = computed(() => {
  const target = linkTarget.value
  return typeof target === 'string' && /^(?:https?:|mailto:|tel:|\/\/)/.test(target)
})
const usesAnchor = computed(() => isExternalLink.value || routerComponent.value === null)
const isLink = computed(() => Boolean(linkTarget.value) && (typeof linkTarget.value === 'string' || !usesAnchor.value))
const linkTag = computed(() => (usesAnchor.value ? 'a' : routerComponent.value))
const linkClasses = computed(() => {
  const classes = [...buttonClasses.value]
  if (props.disabled)
    classes.push('disabled')
  return classes
})
const linkAttrs = computed(() => {
  const common = {
    'aria-disabled': props.disabled || undefined,
    'aria-busy': props.loading || undefined
  }

  if (usesAnchor.value) {
    const target = linkTarget.value as string
    return {
      ...common,
      href: props.disabled ? undefined : target,
      ...(isExternalLink.value && !props.disabled && { target: '_blank', rel: 'noopener noreferrer' })
    }
  }

  return {
    ...common,
    to: linkTarget.value
  }
})

/** Methods */
// Links have no `disabled`, so a disabled or loading link blocks its own click
function onLinkClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    v-if="!isLink"
    v-bind="{ title: title || undefined, id: id || undefined }"
    class="btn"
    :class="buttonClasses"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    @click="emit('click', $event)"
  >
    <template v-if="!visibleLoadingText">
      <slot name="icon" />
      <span v-if="text">{{ text }}</span>
    </template>

    <!-- Loading -->
    <span
      v-if="loading"
      class="icon-spinner-stack"
      aria-hidden="true"
    >
      <UiIconMaterial
        icon-code="&#xe9d0;"
        class="icon-spinner"
      />
    </span>
    <span v-if="visibleLoadingText">{{ visibleLoadingText }}</span>
  </button>

  <!-- Link mode -->
  <component
    :is="linkTag"
    v-else
    v-bind="{ title: title || undefined, id: id || undefined, ...linkAttrs }"
    class="btn"
    :class="linkClasses"
    @click="onLinkClick"
  >
    <template v-if="!visibleLoadingText">
      <slot name="icon" />
      <span v-if="text">{{ text }}</span>
    </template>

    <!-- Loading -->
    <span
      v-if="loading"
      class="icon-spinner-stack"
      aria-hidden="true"
    >
      <UiIconMaterial
        icon-code="&#xe9d0;"
        class="icon-spinner"
      />
    </span>
    <span v-if="visibleLoadingText">{{ visibleLoadingText }}</span>
  </component>
</template>
