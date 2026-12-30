import { useId, useState, type ChangeEvent, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import type { GreenApiCredentials } from '@/shared/api/green-api'
import { DEFAULT_GREEN_API_URL } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useSignIn } from '../model/use-sign-in'
import {
  normalizeCredentials,
  validateCredentials,
  type CredentialsErrors,
} from '../model/validate-credentials'

const INITIAL_VALUES: GreenApiCredentials = {
  apiUrl: DEFAULT_GREEN_API_URL,
  idInstance: '',
  apiTokenInstance: '',
}

interface FieldConfig {
  name: keyof GreenApiCredentials
  label: string
  placeholder: string
  type: 'text' | 'password' | 'url'
  autoComplete: string
  inputMode?: 'numeric'
}

const FIELDS: FieldConfig[] = [
  {
    name: 'idInstance',
    label: 'idInstance',
    placeholder: '7103000000',
    type: 'text',
    autoComplete: 'username',
    inputMode: 'numeric',
  },
  {
    name: 'apiTokenInstance',
    label: 'apiTokenInstance',
    placeholder: 'Токен инстанса',
    type: 'password',
    autoComplete: 'current-password',
  },
  {
    name: 'apiUrl',
    label: 'apiUrl',
    placeholder: DEFAULT_GREEN_API_URL,
    type: 'url',
    autoComplete: 'url',
  },
]

export const SignInForm = () => {
  const formId = useId()
  const { submit, isPending, error } = useSignIn()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState<CredentialsErrors>({})

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.name as keyof GreenApiCredentials
    setValues((current) => ({ ...current, [name]: event.target.value }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const credentials = normalizeCredentials(values)
    const errors = validateCredentials(credentials)
    setFieldErrors(errors)
    if (Object.keys(errors).length === 0) void submit(credentials)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {FIELDS.map((field) => {
        const inputId = `${formId}-${field.name}`
        const errorId = `${inputId}-error`
        const fieldError = fieldErrors[field.name]
        return (
          <div key={field.name} className="grid gap-2">
            <Label htmlFor={inputId}>{field.label}</Label>
            <Input
              id={inputId}
              name={field.name}
              type={field.type}
              inputMode={field.inputMode}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={handleChange}
              disabled={isPending}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? errorId : undefined}
            />
            {fieldError && (
              <p id={errorId} className="text-sm text-destructive">
                {fieldError}
              </p>
            )}
          </div>
        )
      })}
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isPending} className="mt-2">
        {isPending && <Loader2 className="animate-spin" />}
        Войти
      </Button>
    </form>
  )
}
