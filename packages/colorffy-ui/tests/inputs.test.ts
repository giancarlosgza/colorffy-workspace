import type { Component } from 'vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import UiInputCheck from '@/components/ui/input/Check.vue'
import UiInputColorPicker from '@/components/ui/input/ColorPicker.vue'
import UiInputCombobox from '@/components/ui/input/Combobox.vue'
import UiInputDate from '@/components/ui/input/Date.vue'
import UiInputFile from '@/components/ui/input/File.vue'
import UiInputMultiSelect from '@/components/ui/input/MultiSelect.vue'
import UiInputOtp from '@/components/ui/input/Otp.vue'
import UiInputPassword from '@/components/ui/input/Password.vue'
import UiInputPhoneNumber from '@/components/ui/input/PhoneNumber.vue'
import UiInputRadio from '@/components/ui/input/Radio.vue'
import UiInputRange from '@/components/ui/input/Range.vue'
import UiInputSearch from '@/components/ui/input/Search.vue'
import UiInputSelect from '@/components/ui/input/Select.vue'
import UiInputTags from '@/components/ui/input/Tags.vue'
import UiInputText from '@/components/ui/input/Text.vue'
import UiInputTextarea from '@/components/ui/input/Textarea.vue'
import { get, mount } from './mount'

const options = [
  { label: 'One', value: 1 },
  { label: 'Two', value: 2 }
]
const withOptions = { options, optionLabel: 'label', optionValue: 'value' }
const inputs: [string, Component, Record<string, unknown>][] = [
  ['check', UiInputCheck, {}],
  ['color picker', UiInputColorPicker, {}],
  ['combobox', UiInputCombobox, withOptions],
  ['date', UiInputDate, {}],
  ['file', UiInputFile, {}],
  ['multi-select', UiInputMultiSelect, withOptions],
  ['otp', UiInputOtp, {}],
  ['password', UiInputPassword, {}],
  ['phone number', UiInputPhoneNumber, {}],
  ['radio', UiInputRadio, withOptions],
  ['range', UiInputRange, {}],
  ['search', UiInputSearch, {}],
  ['select', UiInputSelect, withOptions],
  ['tags', UiInputTags, {}],
  ['text', UiInputText, {}],
  ['textarea', UiInputTextarea, {}]
]

function describedText(root: ParentNode) {
  return [
    ...root.querySelectorAll('[aria-describedby]')
  ].map(element => element.getAttribute('aria-describedby')!
    .split(' ')
    .map(id => document.getElementById(id)?.textContent?.trim() ?? `missing #${id}`)
    .join(' | '))
}
function isLabelled(root: ParentNode, text: string) {
  const label = [
    ...root.querySelectorAll<HTMLElement>('label, legend, [id]')
  ].find(element => element.textContent?.trim().startsWith(text))
  if (label instanceof HTMLLabelElement && label.control)
    return true
  return !!label?.id && !!root.querySelector(`[aria-labelledby~="${label.id}"]`)
}

describe.each(inputs)('%s input without an id', (_name, component, props) => {
  it('links its label, error and caption', async () => {
    const root = await mount(component, {
      ...props,
      label: 'Field',
      errorMessages: ['Wrong'],
      caption: 'Help'
    })
    expect(isLabelled(root, 'Field')).toBe(true)
    expect(describedText(root)).toContain('Wrong | Help')
  })

  it('shares no id with another one', async () => {
    const field = {
      ...props,
      label: 'Field',
      errorMessages: ['Wrong'],
      caption: 'Help'
    }
    const root = await mount({
      render: () => [
        h(component, field),
        h(component, field)
      ]
    })
    const ids = [
      ...root.querySelectorAll('[id]')
    ].map(element => element.id)
    expect(ids).toEqual([
      ...new Set(ids)
    ])
  })
})

it('keeps a radio round next to a long label', async () => {
  const long = [
    { label: 'A very long label that has to wrap in a narrow column', value: 1 }
  ]
  const root = await mount(UiInputRadio, {
    ...withOptions,
    options: long,
    label: 'Field',
    modelValue: 1,
    style: 'width: 8rem'
  })
  const { width, height } = get(root, 'input').getBoundingClientRect()
  expect(width).toBeCloseTo(height, 1)
})
