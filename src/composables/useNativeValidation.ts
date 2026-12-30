import type { Ref } from 'vue'
import { onBeforeUnmount, ref, watch } from 'vue'

type Translator = (key: string, params?: Record<string, unknown>) => string

export function useNativeValidation(formRef: Ref<HTMLFormElement | null>, t: Translator) {
  const fieldErrors = ref<Record<string, string>>({})
  let boundForm: HTMLFormElement | null = null

  function clearFieldError(name: string): void {
    if (!(name in fieldErrors.value)) return
    const next = { ...fieldErrors.value }
    delete next[name]
    fieldErrors.value = next
  }

  function clearErrors(): void {
    fieldErrors.value = {}
  }

  function messageFor(input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
    const validity = input.validity
    if (validity.valueMissing) return t('validation.required')
    if (validity.typeMismatch && input.type === 'email') return t('validation.email')
    if (validity.tooShort) {
      const min = input.getAttribute('minlength')
      return min ? t('validation.minLength', { min }) : t('validation.invalid')
    }
    if (validity.tooLong) {
      const max = input.getAttribute('maxlength')
      return max ? t('validation.maxLength', { max }) : t('validation.invalid')
    }
    if (validity.rangeUnderflow) return t('validation.minValue', { min: input.getAttribute('min') ?? '' })
    if (validity.rangeOverflow) return t('validation.maxValue', { max: input.getAttribute('max') ?? '' })
    if (validity.patternMismatch) {
      if (input.getAttribute('pattern') === '.*\\S.*') return t('validation.blank')
      return t('validation.invalid')
    }
    if (validity.stepMismatch || validity.badInput) return t('validation.invalid')
    return input.validationMessage || t('validation.invalid')
  }

  function handleInvalid(event: Event): void {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
    if (!input || !input.name) return
    event.preventDefault()
    fieldErrors.value = { ...fieldErrors.value, [input.name]: messageFor(input) }
  }

  function handleInput(event: Event): void {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
    if (!input || !input.name) return
    if (input.validity.valid) {
      clearFieldError(input.name)
    } else if (input.name in fieldErrors.value) {
      fieldErrors.value = { ...fieldErrors.value, [input.name]: messageFor(input) }
    }
  }

  function unbindValidation(): void {
    if (!boundForm) return
    boundForm.removeEventListener('invalid', handleInvalid, true)
    boundForm.removeEventListener('input', handleInput, true)
    boundForm.removeEventListener('change', handleInput, true)
    boundForm = null
  }

  function bindValidation(): void {
    const form = formRef.value
    if (!form || form === boundForm) return
    unbindValidation()
    form.addEventListener('invalid', handleInvalid, true)
    form.addEventListener('input', handleInput, true)
    form.addEventListener('change', handleInput, true)
    boundForm = form
  }

  watch(formRef, (form) => {
    if (form) bindValidation()
    else unbindValidation()
  }, { flush: 'post' })

  onBeforeUnmount(unbindValidation)

  return {
    fieldErrors,
    clearErrors,
    clearFieldError,
    bindValidation,
    unbindValidation,
  }
}
