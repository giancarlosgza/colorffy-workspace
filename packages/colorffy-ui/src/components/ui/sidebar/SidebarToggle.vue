<script setup lang="ts">
import type { ISidebarToggleEmits, ISidebarToggleProps } from '@/types/sidebar'
import UiNavbarToggle from '../navbar/NavbarToggle.vue'

/** Props */
withDefaults(defineProps<ISidebarToggleProps>(), {
  id: 'sidebar-toggle',
  collapsed: false,
  customClass: null
})

/** Emits */
defineEmits<ISidebarToggleEmits>()
</script>

<template>
  <UiNavbarToggle
    :id="id"
    class="drawer-toggle"
    :collapsed="collapsed"
    :controls="controls"
    :collapse-text="collapseText"
    :expand-text="expandText"
    :custom-class="customClass"
    @toggle="$emit('toggle')"
  />
</template>
