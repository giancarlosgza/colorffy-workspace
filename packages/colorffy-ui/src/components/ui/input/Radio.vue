<script setup lang="ts">
import type { IRadioInputEmits, IRadioInputProps } from '@/types/input'
import { computed, useId, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<IRadioInputProps>(), {
  id: null,
  label: null,
  options: () => [],
  optionLabel: null,
  optionValue: null,
  modelValue: null,
  errorMessages: () => [],
  optionalLabel: false,
  caption: null,
  customClass: null,
  disabled: false,
  required: false,
  size: null,
  hideLabel: false,
  inline: true,
  color: null
})

/** Emits */
const emit = defineEmits<IRadioInputEmits>()

/** Model */
const model = defineModel<string | number | null>('modelValue', { default: null })

/** Data */
const labelId = useId()

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const groupName = computed(() => `radio-${baseId.value}`)
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const optionsWrapperClasses = computed(() => [
  props.inline ? 'd-flex flex-wrap gap-5' : 'd-flex flex-column gap-2'
])
const checkClasses = computed(() => [
  'form-check',
  'mb-0',
  props.size
    ? `form-${props.size}`
    : '',
  props.color
    ? `form-check-${props.color}`
    : ''
])
const checkLabelClasses = computed(() => [
  'form-check-label'
])
const radioInputClasses = computed(() => {
  const classes = ['form-check-input']
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})

/** Methods */
function getField(option: unknown, key: string): unknown {
  return (option as Record<string, unknown>)[key]
}

/** Watchers */
watch(model, (value) => {
  emit('update', value)
})
</script>

<template>
  <div :class="groupClasses">
    <!-- Main group label -->
    <label
      v-if="label"
      :id="labelId"
      :class="labelClasses"
    >
      {{ label }}{{ props.required ? ' *' : '' }}
    </label>

    <!-- Options -->
    <div
      :class="optionsWrapperClasses"
      role="radiogroup"
      :aria-labelledby="label ? labelId : undefined"
      :aria-describedby="describedBy"
    >
      <div
        v-for="(option, index) in options"
        :key="`radio-opt-${index}`"
        :class="checkClasses"
      >
        <!-- Input -->
        <input
          :id="`${baseId}-${index}`"
          v-model="model"
          :class="radioInputClasses"
          :name="groupName"
          :value="optionValue ? getField(option, optionValue) : option"
          type="radio"
          :disabled="disabled"
          :required="required"
        >
        <label
          :for="`${baseId}-${index}`"
          :class="checkLabelClasses"
        >
          {{ optionLabel ? getField(option, optionLabel) : option }}
        </label>
      </div>
    </div>

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
