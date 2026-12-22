<script setup lang="ts">
import type { IColorPickerEmits, IColorPickerProps } from '@/types/input'
import { computed } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<IColorPickerProps>(), {
  id: null,
  label: null,
  maxlength: 7,
  modelValue: null,
  errorMessages: () => [],
  placeholder: null,
  disabled: false,
  required: false,
  readonly: false,
  optionalLabel: false,
  caption: null,
  variant: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false
})

/** Emits */
const emit = defineEmits<IColorPickerEmits>()

/** Model */
const model = defineModel<string | null>('modelValue', { default: null })

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const inputIdText = computed(() => `${baseId.value}-text`)
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const colorGroupClasses = computed(() => [
  'form-color-group',
  props.size
    ? `form-${props.size}`
    : '',
  props.variant
    ? `form-${props.variant}`
    : '',
  { 'form-rounded': props.rounded }
])
const colorClasses = computed(() => {
  const classes = ['form-color']
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})
const textClasses = computed(() => {
  const classes = ['form-control']
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})

/** Methods */
// A color input ignores `readonly`, so the picker is kept closed instead
function onPickerClick(event: MouseEvent): void {
  if (props.readonly)
    event.preventDefault()
}
</script>

<template>
  <div :class="groupClasses">
    <!-- Label -->
    <label
      :for="baseId"
      :class="labelClasses"
    >
      {{ label }}{{ required ? ' *' : '' }}
    </label>
    <!-- Hex input name -->
    <label
      :for="inputIdText"
      class="visually-hidden"
    >
      {{ label }}{{ required ? ' *' : '' }}
    </label>

    <!-- Input -->
    <div :class="colorGroupClasses">
      <!-- Picker -->
      <input
        :id="baseId"
        v-model="model"
        type="color"
        :class="colorClasses"
        :disabled="disabled"
        :required="required"
        :aria-readonly="readonly || undefined"
        :aria-invalid="hasErrors || undefined"
        :aria-describedby="describedBy"
        @click="onPickerClick"
        @change="emit('update', model)"
      >
      <!-- Text -->
      <input
        :id="inputIdText"
        v-model.lazy="model"
        type="text"
        :class="textClasses"
        :maxlength="maxlength"
        :placeholder="placeholder ?? undefined"
        :disabled="disabled"
        :readonly="readonly"
        :aria-invalid="hasErrors || undefined"
        :aria-describedby="describedBy"
        @change="emit('update', model)"
      >
    </div>

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
