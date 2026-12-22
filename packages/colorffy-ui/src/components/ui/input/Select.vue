<script setup lang="ts">
import type { ISelectInputEmits, ISelectInputProps } from '@/types/input'
import { computed, watch } from 'vue'
import { useLabels } from '@/composables/useColorffyConfig'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<ISelectInputProps>(), {
  id: null,
  label: null,
  modelValue: null,
  errorMessages: () => [],
  options: () => [],
  optionLabel: null,
  optionValue: null,
  disabled: false,
  required: false,
  optionalLabel: false,
  caption: null,
  variant: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false
})

/** Emits */
const emit = defineEmits<ISelectInputEmits>()

/** Model */
const model = defineModel<string | number | Record<string, unknown> | null>('modelValue', { default: null })

/** Labels */
const l10n = useLabels('select')

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const placeholderText = computed(() => props.placeholder ?? l10n.value.placeholder)
const groupClasses = computed(() => [
  'form-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  'mb-2',
  { 'visually-hidden': props.hideLabel }
])
const selectClasses = computed(() => {
  const classes = ['form-control', 'form-select']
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
    <!-- Input -->
    <label
      :for="baseId"
      :class="labelClasses"
    >
      {{ label }}{{ required ? ' *' : '' }}
    </label>
    <select
      :id="baseId"
      v-model="model"
      :class="selectClasses"
      :placeholder="placeholderText"
      :disabled="disabled"
      :required="required"
      :aria-invalid="hasErrors || undefined"
      :aria-describedby="describedBy"
    >
      <option
        :value="null"
        disabled
      >
        {{ placeholderText }}
      </option>
      <option
        v-for="(option, indexOption) in options"
        :key="`option-${indexOption}`"
        :value="optionValue ? getField(option, optionValue) : option"
      >
        {{ optionLabel ? getField(option, optionLabel) : option }}
      </option>
    </select>

    <!-- Feedback -->
    <FieldFeedback v-bind="feedback">
      <template v-if="$slots.caption" #default>
        <slot name="caption" />
      </template>
    </FieldFeedback>
  </div>
</template>
