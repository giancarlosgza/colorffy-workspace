<script setup lang="ts">
import type { INavbarLinkProps } from '@/types/navbar'
import { computed } from 'vue'

/** Props */
const props = withDefaults(defineProps<INavbarLinkProps>(), {
  text: '',
  to: '',
  href: '',
  active: false,
  disabled: false,
  customClass: '',
  as: 'a'
})

/** Computed */
const linkTarget = computed(() => {
  return props.to || props.href
})
const isExternalLink = computed(() => {
  const target = linkTarget.value
  return typeof target === 'string' && /^(?:https?:|mailto:|tel:|\/\/)/.test(target)
})
const isDisabledLink = computed(() => props.disabled && !!linkTarget.value)
const linkTag = computed(() => isDisabledLink.value ? 'a' : props.as)
const linkProps = computed(() => {
  const baseProps = {
    'class': [
      'nav-link',
      { active: props.active, disabled: props.disabled },
      props.customClass
    ],
    'aria-current': props.active ? 'page' : undefined,
    'aria-disabled': props.disabled || undefined,
    'disabled': props.disabled || undefined
  }

  if (isDisabledLink.value)
    return { ...baseProps, role: 'link' }

  const target = linkTarget.value

  if (typeof target === 'string' && (props.as === 'a' || isExternalLink.value)) {
    return {
      ...baseProps,
      href: target,
      ...(isExternalLink.value && {
        target: '_blank',
        rel: 'noopener noreferrer'
      })
    }
  }

  return {
    ...baseProps,
    to: target
  }
})
</script>

<template>
  <li class="nav-item">
    <component
      :is="linkTag"
      v-bind="linkProps"
    >
      <slot name="icon" />
      {{ text }}
    </component>
  </li>
</template>
