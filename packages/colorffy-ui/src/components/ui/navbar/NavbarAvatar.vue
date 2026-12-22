<script setup lang="ts">
import type { INavbarAvatarEmits, INavbarAvatarProps } from '@/types/navbar'
import { computed } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import UiAvatar from '../image/Avatar.vue'

/** Props */
const props = withDefaults(defineProps<INavbarAvatarProps>(), {
  src: null,
  initials: null,
  size: 'navbar',
  maskShape: null,
  maskStretch: false,
  status: null,
  color: null,
  variant: null,
  customClass: null
})

/** Emits */
defineEmits<INavbarAvatarEmits>()

/** Labels */
const l10n = useLabels('navbar')

/** Computed */
const altText = computed(() => props.alt ?? l10n.value.avatarAlt)
</script>

<template>
  <span
    class="nav-link avatar-link"
    :class="[
      { 'p-2': size === 'sm' },
      customClass,
    ]"
    role="button"
    tabindex="0"
    :aria-label="altText"
    @click="$emit('click')"
    @keydown.enter.prevent="$emit('click')"
    @keydown.space.prevent="$emit('click')"
  >
    <UiAvatar
      :src="src ?? undefined"
      :alt="altText"
      :size
      :initials
      :color
      :variant
      :status
      :mask-shape="maskShape"
      :mask-stretch="maskStretch"
    />
  </span>
</template>
