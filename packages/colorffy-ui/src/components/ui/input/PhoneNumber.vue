<script setup lang="ts">
import type { IPhoneNumberInputEmits, IPhoneNumberInputProps } from '@/types/input'
import { computed } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import { useTextUtils } from '@/composables/useTextUtils'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<IPhoneNumberInputProps>(), {
  id: null,
  label: null,
  modelValue: '',
  errorMessages: () => [],
  maxlength: 50,
  placeholder: null,
  disabled: false,
  required: false,
  autofocus: false,
  optionalLabel: false,
  caption: null,
  variant: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false
})

/** Emits */
const emit = defineEmits<IPhoneNumberInputEmits>()

/** Model */
const model = defineModel<string | null>('modelValue', { default: '' })

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)
const { formatPhoneNumber } = useTextUtils()

/** Computed */
const value = computed({
  get: () => {
    const currentValue = model.value ?? ''
    return currentValue
      ? formatPhoneNumber(currentValue)
      : ''
  },
  set: (value: string | null) => {
    const digits = (value ?? '').replace(/\D/g, '')
    model.value = digits
    emit('update', digits)
  }
})
const placeholderText = computed(() => props.placeholder ?? undefined)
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
      v-model="value"
      :class="inputClasses"
      :maxlength="maxlength"
      :placeholder="placeholderText"
      :disabled="disabled"
      :required="required"
      :autofocus="autofocus"
      :aria-invalid="hasErrors || undefined"
      :aria-describedby="describedBy"
    >

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
