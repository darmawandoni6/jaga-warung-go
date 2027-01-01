import { ImageOff, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { isValidLogoUrl } from '@/features/users/schemas/store-settings-form.schema'

interface StoreLogoPreviewProps {
  logoUrl: string
}

export function StoreLogoPreview({ logoUrl }: StoreLogoPreviewProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const trimmedUrl = logoUrl.trim()
  const validUrl = trimmedUrl !== '' && isValidLogoUrl(trimmedUrl)

  useEffect(() => {
    setImageFailed(false)
  }, [trimmedUrl])

  return (
    <div className="space-y-2">
      <p className="text-[13px] font-medium leading-none text-foreground">
        Preview Logo
      </p>
      <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-control border border-border bg-muted/30">
        {validUrl && !imageFailed ? (
          <img
            src={trimmedUrl}
            alt="Preview logo toko"
            className="h-full w-full object-contain"
            onError={() => setImageFailed(true)}
          />
        ) : validUrl && imageFailed ? (
          <div className="flex flex-col items-center gap-1.5 px-2 text-center text-muted-foreground">
            <ImageOff className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px]">Gagal memuat gambar</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 px-2 text-center text-muted-foreground">
            <Store className="h-6 w-6" aria-hidden="true" />
            <span className="text-[11px] leading-tight">
              {trimmedUrl ? 'URL logo belum valid' : 'Belum ada logo'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
