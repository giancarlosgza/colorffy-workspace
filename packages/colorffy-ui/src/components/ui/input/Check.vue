<script setup lang="ts">
import type { ICheckEmits, ICheckProps } from '@/types/input'
import { computed, getCurrentInstance, ref, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<ICheckProps>(), {
  id: null,
  type: 'checkbox',
  modelValue: false,
  errorMessages: () => [],
  placeholder: null,
  disabled: false,
  required: false,
  readonly: false,
  optionalLabel: false,
  caption: null,
  rounded: false,
  customClass: null,
  size: null,
  hideLabel: false,
  variant: null,
  color: null
})

/** Emits */
const emit = defineEmits<ICheckEmits>()

/** Data */
// A local copy keeps the box usable without v-model; a bound parent stays the source of truth, as with defineModel
const model = ref<string | boolean | null>(props.modelValue)
const instance = getCurrentInstance()

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const groupClasses = computed(() => [
  'form-check',
  { 'form-invalid': hasErrors.value },
  props.size
    ? `form-${props.size}`
    : '',
  props.variant
    ? `form-check-${props.variant}`
    : '',
  props.color
    ? `form-check-${props.color}`
    : ''
])
const labelClasses = computed(() => [
  'form-check-label',
  { 'visually-hidden': props.hideLabel }
])
const checkClasses = computed(() => {
  const classes = ['form-check-input']
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})
const checked = computed({
  get: () => model.value,
  set: (value: string | boolean | null) => {
    if (!isBound())
      model.value = value
    emit('update:modelValue', Boolean(value))
  }
})

/** Methods */
function isBound(): boolean {
  const vnodeProps = instance?.vnode.props
  if (!vnodeProps)
    return false
  const hasValue = 'modelValue' in vnodeProps || 'model-value' in vnodeProps
  const hasListener = 'onUpdate:modelValue' in vnodeProps || 'onUpdate:model-value' in vnodeProps
  return hasValue && hasListener
}

/** Watchers */
watch(() => props.modelValue, (value) => {
  model.value = value
})
watch(model, (value) => {
  emit('update', value)
})
</script>

<template>
  <div :class="groupClasses">
    <!-- Input -->
    <input
      :id="baseId"
      v-model="checked"
      :class="checkClasses"
      :type="type"
      :disabled="disabled"
      :required="required"
      :aria-invalid="hasErrors || undefined"
      :aria-describedby="describedBy"
    >
    <div>
      <label
        :for="baseId"
        :class="labelClasses"
      >
        {{ label }}{{ required ? ' *' : '' }}
      </label>

      <!-- Feedback -->
      <FieldFeedback v-bind="feedback">
        <template v-if="$slots.caption" #default>
          <slot name="caption" />
        </template>
      </FieldFeedback>
    </div>
  </div>
</template>
