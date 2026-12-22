import type { MaybeRefOrGetter } from 'vue'
import type { IBaseInputProps } from '@/types/shared'
import { computed, onBeforeUpdate, ref, toValue, useId, useSlots } from 'vue'

type FieldFeedbackProps = Pick<IBaseInputProps, 'id' | 'errorMessages' | 'caption' | 'optionalLabel'>

/**
 * Ids and state of the messages under a field. `baseId` is the field's `id`, or
 * a generated one, so the label and the messages stay linked without it.
 */
export function useFieldFeedback(props: FieldFeedbackProps, fieldId?: MaybeRefOrGetter<string>) {
  const uid = useId()
  const slots = useSlots()
  const hasCaptionSlot = ref(!!slots.caption)

  const baseId = computed(() => toValue(fieldId) ?? props.id ?? uid)
  const hasErrors = computed(() => !!props.errorMessages?.length)
  const hasOptional = computed(() => !!props.optionalLabel && !hasErrors.value)
  const errorId = computed(() => (hasErrors.value
    ? `${baseId.value}-error-0`
    : undefined))
  const captionId = computed(() => (props.caption || hasCaptionSlot.value || hasOptional.value
    ? `${baseId.value}-caption`
    : undefined))
  const describedBy = computed(() => [errorId.value, captionId.value].filter(Boolean).join(' ') || undefined)
  const feedback = computed(() => ({
    errorId: errorId.value,
    errorMessage: props.errorMessages?.[0],
    captionId: captionId.value,
    caption: props.caption,
    optional: hasOptional.value
  }))

  // Slots aren't reactive, so a conditional #caption is read again on each update
  onBeforeUpdate(() => {
    hasCaptionSlot.value = !!slots.caption
  })

  return {
    baseId,
    hasErrors,
    describedBy,
    feedback
  }
}
