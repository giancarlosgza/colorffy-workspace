<script setup lang="ts">
import type { INavbarBrandProps } from '@/types/navbar'
import { computed } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'

/** Props */
const props = withDefaults(defineProps<INavbarBrandProps>(), {
  text: '',
  to: '',
  href: '',
  logo: null,
  initials: null,
  customClass: null,
  as: 'a'
})

/** Labels */
const l10n = useLabels('navbar')

/** Computed */
const linkTarget = computed(() => {
  return props.to || props.href
})
const isExternalLink = computed(() => {
  const target = linkTarget.value
  return typeof target === 'string' && /^(?:https?:|mailto:|tel:|\/\/)/.test(target)
})
const linkProps = computed(() => {
  const baseProps = {
    'class': 'navbar-logo',
    'aria-label': props.text || undefined
  }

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
  <div class="navbar-brand" :class="customClass">
    <!-- Custom link -->
    <template v-if="$slots.link">
      <span
        v-if="initials && !logo"
        class="initials-avatar initials-navbar"
        v-text="initials"
      />
      <img
        v-else-if="logo"
        :src="logo"
        class="navbar-logo-img"
        :alt="l10n.brandAlt"
      >
      <slot
        name="link"
        :link-target="linkTarget"
        :brand-text="text"
      />
    </template>

    <!-- Brand link -->
    <component
      :is="props.as"
      v-else
      v-bind="linkProps"
    >
      <span
        v-if="initials && !logo"
        class="initials-avatar initials-navbar"
        :aria-hidden="text ? 'true' : undefined"
        v-text="initials"
      />
      <img
        v-else-if="logo"
        :src="logo"
        class="navbar-logo-img"
        :alt="text ? '' : l10n.brandAlt"
      >
      {{ text }}
    </component>
  </div>
</template>
