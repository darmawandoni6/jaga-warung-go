import { QrCode } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatDateTime } from '@/lib/format'

interface PaymentQrProps {
  imageUrl: string | null
  qrString: string | null
  expiresAt: string | null
}

export function PaymentQr({ imageUrl, qrString, expiresAt }: PaymentQrProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [imageUrl])

  if (!imageUrl && !qrString && !expiresAt) return null

  return (
    <div className="grid gap-4 rounded-control border border-border bg-muted/30 p-4 sm:grid-cols-[160px_minmax(0,1fr)]">
      <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-control border border-border bg-card">
        {imageUrl && !failed ? (
          <img
            src={imageUrl}
            alt="QRIS pembayaran"
            className="h-full w-full object-contain"
            onError={() => setFailed(true)}
          />
        ) : (
          <QrCode className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          QRIS
        </p>
        {expiresAt ? (
          <p className="text-[13px] text-foreground">
            Kedaluwarsa:{' '}
            <span className="font-medium">{formatDateTime(expiresAt)}</span>
          </p>
        ) : null}
        {qrString ? (
          <div>
            <p className="text-xs text-muted-foreground">QR String</p>
            <p className="mt-1 break-all rounded-control border border-border bg-card p-2 font-mono text-[11px] leading-4 text-foreground">
              {qrString}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
