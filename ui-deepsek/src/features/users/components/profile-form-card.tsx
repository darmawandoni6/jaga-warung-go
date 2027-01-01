import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/users/schemas/profile-form.schema'
import { useToast } from '@/hooks/use-toast'
import { getInitials } from '@/lib/text'
import type {
  UpdateProfileInput,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

interface ProfileFormCardProps {
  profile: UserRecord | null
  onSubmit: (input: UpdateProfileInput) => Promise<UserMutationResult>
}

const emptyValues: ProfileFormValues = { name: '' }

export function ProfileFormCard({ profile, onSubmit }: ProfileFormCardProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    reset({ name: profile?.name ?? '' })
    setFormError(null)
  }, [profile, reset])

  const submit = handleSubmit(async (values) => {
    if (!profile) return
    setFormError(null)
    const result = await onSubmit({ name: values.name.trim() })
    if (!result.ok) {
      if (result.field === 'name') {
        setError('name', { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    toast({
      title: 'Profil berhasil diperbarui',
      description: 'Perubahan tersimpan pada data dummy lokal.',
      variant: 'success',
    })
  })

  if (!profile) return null

  return (
    <Card
      title="Profile Information"
      description="Data pengguna demo lokal yang mengikuti bentuk response backend."
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary"
        >
          {getInitials(profile.name)}
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-foreground">
            {profile.name}
          </p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {profile.phone} • {profile.store_name}
          </p>
        </div>
      </div>

      <form
        id="profile-form"
        onSubmit={submit}
        className="mt-6 space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Name"
            htmlFor="profile-name"
            required
            error={errors.name?.message}
          >
            <Input
              id="profile-name"
              placeholder="Nama pengguna"
              maxLength={100}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField
            label="Phone"
            htmlFor="profile-phone"
            hint="Nomor telepon adalah identitas login dan tidak dapat diubah."
          >
            <Input
              id="profile-phone"
              value={profile.phone}
              readOnly
              disabled
              className="bg-muted/40"
            />
          </FormField>
        </div>

        <div className="rounded-control border border-border bg-muted/30 px-3.5 py-3 text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Toko</span>
            <span className="font-medium text-foreground">
              {profile.store_name}
            </span>
          </div>
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {isSubmitting ? 'Menyimpan...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
