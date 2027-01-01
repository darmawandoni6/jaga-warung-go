import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Loader2, LogIn } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FormField } from '@/components/shared/form-field/form-field'
import { PasswordInput } from '@/components/shared/password-input/password-input'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MOCK_CREDENTIALS } from '@/features/auth/data/auth.mock'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/login.schema'
import { useToast } from '@/hooks/use-toast'

export function LoginForm() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await login({
      phone: values.phone.trim(),
      password: values.password.trim(),
    })
    if (!result.success) {
      setFormError(result.message)
      return
    }
    toast({
      title: 'Berhasil masuk',
      description: 'Selamat datang di POSNova.',
      variant: 'success',
    })
    navigate('/dashboard', { replace: true })
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <FormField
        label="Nomor Telepon"
        htmlFor="phone"
        required
        error={errors.phone?.message}
      >
        <Input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          aria-invalid={Boolean(errors.phone)}
          {...register('phone')}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="password"
        required
        error={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="Masukkan password"
          aria-invalid={Boolean(errors.password)}
          {...register('password')}
        />
      </FormField>

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="h-4 w-4" aria-hidden="true" />
        )}
        {isSubmitting ? 'Memuat...' : 'Masuk'}
      </Button>

      <div className="rounded-control border border-border bg-muted/60 px-3 py-2.5 text-center text-xs text-muted-foreground">
        Demo lokal: <span className="font-medium text-foreground">{MOCK_CREDENTIALS.phone}</span>{' '}
        / <span className="font-medium text-foreground">{MOCK_CREDENTIALS.password}</span>
      </div>
    </form>
  )
}
