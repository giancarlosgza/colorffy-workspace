<script setup lang="ts">
import type { IFileInputEmits, IFileInputProps } from '@/types/input'
import { computed, ref, toRefs, watch } from 'vue'
import { useFieldFeedback } from '@/composables/useFieldFeedback'
import UiIconMaterial from '../icon/Material.vue'
import FieldFeedback from './FieldFeedback.vue'

/** Props */
const props = withDefaults(defineProps<IFileInputProps>(), {
  id: null,
  label: null,
  inputLabel: null,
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
const emit = defineEmits<IFileInputEmits>()

/** Model */
const model = defineModel<File | null>('modelValue', { default: null })

/** Data */
const inputRef = ref<HTMLInputElement | null>(null)
const { label, inputLabel } = toRefs(props)

/** Composables */
const { baseId, hasErrors, describedBy, feedback } = useFieldFeedback(props)

/** Computed */
const groupClasses = computed(() => [
  'input-file-group',
  { 'form-invalid': hasErrors.value }
])
const labelClasses = computed(() => [
  { 'visually-hidden': props.hideLabel }
])
const dropboxClasses = computed(() => [
  'input-file-dropbox',
  {
    'valid-file': !!model.value,
    'dropbox-lg': props.size === 'lg'
  }
])
const fileClasses = computed(() => {
  const classes = ['form-control', 'input-file']
  if (props.customClass) {
    classes.push(props.customClass)
  }
  return classes
})

/** Methods */
function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0] ?? null

  model.value = file
  emit('update', file)
}

/** Watchers */
// The native input keeps the old file after the model is cleared, so picking it again would fire no event
watch(model, (file) => {
  if (!file && inputRef.value)
    inputRef.value.value = ''
})
</script>

<template>
  <div>
    <div :class="groupClasses">
      <!-- Label -->
      <label
        :for="baseId"
        :class="labelClasses"
      >
        {{ label }}{{ props.required ? ' *' : '' }}
      </label>
      <div :class="dropboxClasses">
        <!-- Input -->
        <input
          :id="baseId"
          ref="inputRef"
          :class="fileClasses"
          type="file"
          :disabled="disabled"
          :required="required"
          :aria-invalid="hasErrors || undefined"
          :aria-describedby="describedBy"
          @input="handleInput"
        >

        <!-- File info -->
        <div
          v-if="model"
          class="input-file-text"
        >
          <UiIconMaterial icon-code="&#xe876;" />
          <p v-text="model ? model.name : ''" />
        </div>
        <div
          v-else
          class="input-file-text"
        >
          <UiIconMaterial icon-code="&#xe2c3;" />
          <p v-text="inputLabel" />
        </div>
      </div>

      <!-- Feedback -->
      <FieldFeedback v-bind="feedback">
        <template v-if="$slots.caption" #default>
          <slot name="caption" />
        </template>
      </FieldFeedback>
    </div>
  </div>
</template>
