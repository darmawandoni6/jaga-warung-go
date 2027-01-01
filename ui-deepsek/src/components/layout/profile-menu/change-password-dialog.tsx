import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { PasswordInput } from '@/components/shared/password-input/password-input'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/components/layout/profile-menu/change-password.schema'
import { useToast } from '@/hooks/use-toast'

interface ChangePasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
}: ChangePasswordDialogProps) {
  const { toast } = useToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      old_password: '',
      new_password: '',
      confirm_password: '',
    },
  })

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  const onSubmit = handleSubmit(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    toast({
      title: 'Password berhasil diperbarui',
      description: 'Simulasi lokal berhasil. Tidak ada perubahan ke backend.',
      variant: 'success',
    })
    reset()
    onOpenChange(false)
  })

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Ubah Password"
      description="Masukkan password lama dan password baru. Perubahan ini hanya simulasi lokal."
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" form="change-password-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting ? 'Menyimpan...' : 'Simpan Password'}
          </Button>
        </>
      }
    >
      <form
        id="change-password-form"
        onSubmit={onSubmit}
        className="space-y-4"
        noValidate
      >
        <FormField
          label="Password Lama"
          htmlFor="old_password"
          required
          error={errors.old_password?.message}
        >
          <PasswordInput
            id="old_password"
            autoComplete="current-password"
            placeholder="Masukkan password lama"
            aria-invalid={Boolean(errors.old_password)}
            {...register('old_password')}
          />
        </FormField>
        <FormField
          label="Password Baru"
          htmlFor="new_password"
          required
          error={errors.new_password?.message}
        >
          <PasswordInput
            id="new_password"
            autoComplete="new-password"
            placeholder="Masukkan password baru"
            aria-invalid={Boolean(errors.new_password)}
            {...register('new_password')}
          />
        </FormField>
        <FormField
          label="Konfirmasi Password Baru"
          htmlFor="confirm_password"
          required
          error={errors.confirm_password?.message}
        >
          <PasswordInput
            id="confirm_password"
            autoComplete="new-password"
            placeholder="Ulangi password baru"
            aria-invalid={Boolean(errors.confirm_password)}
            {...register('confirm_password')}
          />
        </FormField>
      </form>
    </Dialog>
  )
}
