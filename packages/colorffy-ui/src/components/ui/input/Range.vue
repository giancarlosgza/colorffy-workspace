<script setup lang="ts">
import type { IRangeInputEmits, IRangeInputProps } from '@/types/input'
import { computed, onMounted, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<IRangeInputProps>(), {
  id: null,
  label: null,
  min: 0,
  max: 100,
  step: 1,
  modelValue: null,
  errorMessages: () => [],
  optionalLabel: false,
  caption: null,
  variant: null,
  rounded: false,
  customClass: null,
  disabled: false,
  size: null,
  hideLabel: false,
  required: false
})

/** Emits */
const emit = defineEmits<IRangeInputEmits>()

/** Model */
const model = defineModel<string | number | null>('modelValue', { default: null })

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const rangeClasses = computed(() => {
  const classes = ['form-control', 'form-range']
  if (props.variant) {
    classes.push(`form-${props.variant}`)
  }
  if (props.size) {
    classes.push(`form-${props.size}`)
  }
  if (props.rounded) {
    classes.push('form-rounded')
  }
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})
const valueAsPercent = computed(() => {
  // A legitimate 0 must not be discarded
  const numeric = Number(model.value)
  const currentValue = model.value === null || model.value === '' || Number.isNaN(numeric)
    ? props.min
    : numeric
  const percent = ((currentValue - props.min) / (props.max - props.min)) * 100
  return Math.round(percent)
})

/** Watchers */
watch(model, (value) => {
  emit('update', value)
})

/** Lifecycle */
// An empty model takes `min`, so the native thumb matches the stored value
onMounted(() => {
  model.value ??= props.min
})
</script>

<template>
  <div :class="groupClasses">
    <!-- Input -->
    <label
      :for="baseId"
      :class="labelClasses"
    >
      {{ label }}{{ required ? ' *' : '' }}
    </label>
    <input
      :id="baseId"
      v-model="model"
      :class="rangeClasses"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :aria-invalid="hasErrors || undefined"
      :aria-describedby="describedBy"
      :style="`--_input-range-track-fill: ${valueAsPercent}%;`"
      :disabled="disabled"
    >

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
