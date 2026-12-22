<script setup lang="ts">
import type { ITextareaInputEmits, ITextareaInputProps } from '@/types/input'
import { computed, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<ITextareaInputProps>(), {
  id: null,
  label: null,
  modelValue: null,
  errorMessages: () => [],
  maxlength: 500,
  placeholder: null,
  disabled: false,
  required: false,
  readonly: false,
  autofocus: false,
  optionalLabel: false,
  caption: null,
  rows: 4,
  cols: undefined,
  resize: 'vertical',
  variant: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false
})

/** Emits */
const emit = defineEmits<ITextareaInputEmits>()

/** Model */
const model = defineModel<string | null>('modelValue', { default: null })

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const placeholderText = computed(() => props.placeholder ?? undefined)
const textareaStyle = computed(() => ({
  resize: props.resize
}))
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const textareaClasses = computed(() => {
  const classes = ['form-control']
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

/** Watchers */
watch(model, (value) => {
  emit('update', value)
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
    <textarea
      :id="baseId"
      v-model="model"
      :class="textareaClasses"
      :maxlength="maxlength"
      :placeholder="placeholderText"
      :rows="rows"
      :cols="cols"
      :disabled="disabled"
      :required="required"
      :readonly="readonly"
      :autofocus="autofocus"
      :style="textareaStyle"
      :aria-invalid="hasErrors || undefined"
      :aria-describedby="describedBy"
    />

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
