<script setup lang="ts">
import type { ITextInputEmits, ITextInputProps } from '@/types/input'
import { computed, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<ITextInputProps>(), {
  id: null,
  label: null,
  modelValue: null,
  errorMessages: () => [],
  type: 'text',
  maxlength: 50,
  placeholder: null,
  disabled: false,
  required: false,
  readonly: false,
  autofocus: false,
  optionalLabel: false,
  caption: null,
  min: null,
  max: null,
  variant: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false,
  autocomplete: null,
  adornments: 'attached'
})

/** Emits */
const emit = defineEmits<ITextInputEmits>()

/** Model */
const model = defineModel<string | number | null>('modelValue', { default: null })

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const inputModel = computed<string | number | null>({
  get: () => model.value,
  set: (val) => {
    if (props.type !== 'number') {
      model.value = val
      return
    }
    if (val === '' || val === null) {
      model.value = null
      return
    }
    const num = Number(val)
    model.value = Number.isNaN(num)
      ? null
      : num
  }
})
const placeholderText = computed(() => props.placeholder ?? undefined)
const minValue = computed(() => (props.type === 'number'
  ? props.min ?? undefined
  : undefined))
const maxValue = computed(() => (props.type === 'number'
  ? props.max ?? undefined
  : undefined))
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const inputClasses = computed(() => {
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
const inputAttrs = computed(() => ({
  'id': baseId.value,
  'class': inputClasses.value,
  'type': props.type,
  'maxlength': props.maxlength,
  'placeholder': placeholderText.value,
  'min': minValue.value,
  'max': maxValue.value,
  'disabled': props.disabled,
  'required': props.required,
  'readonly': props.readonly,
  'autofocus': props.autofocus,
  'autocomplete': props.autocomplete ?? undefined,
  'aria-invalid': hasErrors.value || undefined,
  'aria-describedby': describedBy.value
}))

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
    <div
      v-if="$slots.prefix || $slots.suffix"
      class="input-group"
      :class="{ 'input-group-inline': adornments === 'inline' }"
    >
      <span
        v-if="$slots.prefix"
        class="input-group-prefix"
      >
        <slot name="prefix" />
      </span>
      <input
        v-model="inputModel"
        v-bind="inputAttrs"
      >
      <span
        v-if="$slots.suffix"
        class="input-group-suffix"
      >
        <slot name="suffix" />
      </span>
    </div>
    <input
      v-else
      v-model="inputModel"
      v-bind="inputAttrs"
    >

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
