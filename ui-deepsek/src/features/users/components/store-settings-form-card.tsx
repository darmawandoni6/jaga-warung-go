import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { StoreLogoPreview } from '@/features/users/components/store-logo-preview'
import {
  storeSettingsFormSchema,
  type StoreSettingsFormValues,
} from '@/features/users/schemas/store-settings-form.schema'
import { useToast } from '@/hooks/use-toast'
import type {
  UpdateStoreSettingsInput,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

interface StoreSettingsFormCardProps {
  profile: UserRecord | null
  onSubmit: (
    input: UpdateStoreSettingsInput,
  ) => Promise<UserMutationResult>
}

const emptyValues: StoreSettingsFormValues = {
  store_name: '',
  store_address: '',
  store_phone: '',
  store_logo: '',
}

export function StoreSettingsFormCard({
  profile,
  onSubmit,
}: StoreSettingsFormCardProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StoreSettingsFormValues>({
    resolver: zodResolver(storeSettingsFormSchema),
    defaultValues: emptyValues,
  })

  const logoUrl = watch('store_logo')

  useEffect(() => {
    reset({
      store_name: profile?.store_name ?? '',
      store_address: profile?.store_address ?? '',
      store_phone: profile?.store_phone ?? '',
      store_logo: profile?.store_logo ?? '',
    })
    setFormError(null)
  }, [profile, reset])

  const submit = handleSubmit(async (values) => {
    if (!profile) return
    setFormError(null)
    const result = await onSubmit({
      store_name: values.store_name.trim(),
      store_address: values.store_address.trim(),
      store_phone: values.store_phone.trim(),
      store_logo: values.store_logo.trim(),
    })

    if (!result.ok) {
      if (
        result.field === 'store_name' ||
        result.field === 'store_address' ||
        result.field === 'store_phone' ||
        result.field === 'store_logo'
      ) {
        setError(result.field, { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    toast({
      title: 'Pengaturan toko berhasil disimpan',
      description: 'Identitas toko pada data dummy lokal telah diperbarui.',
      variant: 'success',
    })
  })

  if (!profile) return null

  return (
    <Card
      title="Store Identity"
      description="Perubahan lokal ini memengaruhi nama toko di header aplikasi."
    >
      <form
        id="store-settings-form"
        onSubmit={submit}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)]">
          <StoreLogoPreview logoUrl={logoUrl} />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Store Name"
              htmlFor="store-name"
              required
              error={errors.store_name?.message}
            >
              <Input
                id="store-name"
                placeholder="Contoh: Toko Nusantara"
                maxLength={100}
                aria-invalid={Boolean(errors.store_name)}
                {...register('store_name')}
              />
            </FormField>

            <FormField
              label="Store Phone"
              htmlFor="store-phone"
              error={errors.store_phone?.message}
            >
              <Input
                id="store-phone"
                placeholder="Contoh: 0227654321"
                maxLength={15}
                inputMode="tel"
                aria-invalid={Boolean(errors.store_phone)}
                {...register('store_phone')}
              />
            </FormField>

            <FormField
              label="Store Address"
              htmlFor="store-address"
              error={errors.store_address?.message}
            >
              <Input
                id="store-address"
                placeholder="Contoh: Jl. Merdeka No. 12, Bandung"
                autoComplete="street-address"
                aria-invalid={Boolean(errors.store_address)}
                {...register('store_address')}
              />
            </FormField>

            <FormField
              label="Store Logo"
              htmlFor="store-logo"
              error={errors.store_logo?.message}
              hint="URL gambar logo (opsional). Tidak ada upload file di backend."
            >
              <Input
                id="store-logo"
                type="url"
                placeholder="https://example.com/logo.png"
                aria-invalid={Boolean(errors.store_logo)}
                {...register('store_logo')}
              />
            </FormField>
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
