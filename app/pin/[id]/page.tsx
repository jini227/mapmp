'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Pin } from '@/lib/types'
import { KakaoMap } from '@/components/kakao-map'
import { db } from '@/lib/firebase'
import { doc, onSnapshot } from 'firebase/firestore'

export default function PinSharePage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const [pin, setPin] = useState<Pin | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const unsub = onSnapshot(
      doc(db, 'pins', id),
      (snap) => {
        if (!snap.exists()) {
          setPin(null)
          setError('해당 낙서를 찾을 수 없습니다.')
          return
        }
        const data = snap.data() as Omit<Pin, 'id'>
        setPin({
          id: snap.id,
          lat: Number(data.lat),
          lng: Number(data.lng),
          message: String((data as any).message ?? ''),
          author: String((data as any).author ?? '익명'),
          category: (data as any).category,
          createdAt: String((data as any).createdAt ?? new Date(0).toISOString()),
        })
        setError(null)
      },
      (e) => {
        setError(e.message)
      },
    )

    return () => unsub()
  }, [id])

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <header className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="bg-card/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg text-sm font-medium text-card-foreground"
          >
            홈으로
          </Link>
          <div className="bg-card/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg">
            <span className="text-sm font-semibold text-card-foreground">공유된 낙서</span>
          </div>
        </div>

        {error && (
          <div className="mt-3 bg-destructive/90 text-destructive-foreground rounded-2xl px-4 py-2 shadow-lg text-sm">
            {error}
          </div>
        )}
      </header>

      <div className="absolute inset-0">
        {pin ? (
          <KakaoMap
            pins={[pin]}
            onMapClick={() => {}}
            onPinClick={() => {}}
            selectedPin={pin}
            onCloseOverlay={() => {}}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="bg-card/95 backdrop-blur-sm rounded-2xl px-5 py-3 shadow-lg text-sm text-card-foreground">
              로딩 중...
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
