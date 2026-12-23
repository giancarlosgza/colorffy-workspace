<script setup lang="ts">
import type { StyleValue } from 'vue'
import { breakpointsBootstrapV5, useBreakpoints } from '@vueuse/core'
import { computed, onMounted, ref } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import UiIconMaterial from '../ui/icon/Material.vue'
import StateBaseSkeleton from './BaseSkeleton.vue'

/** Interfaces */
interface ITableSkeletonProps {
  skeletonRows?: number
  skeletonCols?: number
  /** @deprecated Set `skeletonCols`. Removed in 4.0. */
  skeletonColExpanded?: number
  iconCols?: number[]
  customClass?: string | string[] | null
  skeletonStyles?: StyleValue
  role?: string
  ariaLabel?: string
  ariaLive?: 'off' | 'polite' | 'assertive'
  /** @deprecated Set `skeletonCols`. Removed in 4.0. */
  isExpanded?: boolean
}

/** Props */
const props = withDefaults(defineProps<ITableSkeletonProps>(), {
  skeletonRows: 12,
  skeletonCols: 5,
  skeletonColExpanded: 7,
  iconCols: () => [],
  customClass: null,
  skeletonStyles: null,
  role: 'status',
  ariaLive: 'polite',
  isExpanded: false
})

/** Labels */
const l10n = useLabels('loading')

/** Data */
// False until mounted, so SSR and the first client render match
const isClient = ref(false)

/** Composables */
const breakpoints = useBreakpoints(breakpointsBootstrapV5)
const smAndDown = breakpoints.smallerOrEqual('sm')

/** Computed */
const isMobile = computed(() => isClient.value && smAndDown.value)
const expandedSkeletonCols = computed(() => {
  return props.isExpanded ? props.skeletonColExpanded : props.skeletonCols
})
const tbodyClasses = computed<(string | string[])[]>(() => {
  const classes: (string | string[])[] = []

  if (props.customClass) {
    classes.push(props.customClass)
  }

  return classes
})
const loadingLabel = computed(() => props.ariaLabel ?? l10n.value.table)
const ariaAttributes = computed(() => {
  const attributes: Record<string, string> = {}

  if (props.role)
    attributes.role = props.role
  if (props.ariaLive && props.ariaLive !== 'off')
    attributes['aria-live'] = props.ariaLive

  return attributes
})

/** Lifecycle */
onMounted(() => {
  isClient.value = true
})
</script>

<template>
  <tbody
    :class="tbodyClasses"
    :style="skeletonStyles"
  >
    <tr
      v-for="skeletonTableRowIndex in skeletonRows"
      :key="`row-${skeletonTableRowIndex}`"
      :aria-hidden="skeletonTableRowIndex > 1 || undefined"
    >
      <td
        v-for="skeletonTableColIndex in expandedSkeletonCols"
        :key="`col-${skeletonTableColIndex}`"
        :class="{ 'text-center': iconCols.includes(skeletonTableColIndex) }"
      >
        <!-- One announcement for the whole table -->
        <span
          v-if="skeletonTableRowIndex === 1 && skeletonTableColIndex === 1"
          class="visually-hidden"
          v-bind="ariaAttributes"
        >{{ loadingLabel }}</span>
        <UiIconMaterial
          v-show="!isMobile || iconCols.includes(skeletonTableColIndex)"
          class="text-muted animation-spin"
          :class="{ 'me-2': !iconCols.includes(skeletonTableColIndex) }"
          icon-code="&#xe9d0;"
          aria-hidden="true"
        />
        <StateBaseSkeleton
          v-if="!iconCols.includes(skeletonTableColIndex)"
          class="col-12 col-md-6"
          role=""
          aria-label=""
          aria-live="off"
          aria-hidden="true"
        />
      </td>
    </tr>
  </tbody>
</template>
