'use client'

import { useCallback, useState } from 'react'
import { KakaoMap } from '@/components/kakao-map'
import { PinModal } from '@/components/pin-modal'
import { usePins } from '@/hooks/use-pins'
import { toast } from '@/hooks/use-toast'
import type { Pin, PinCategory } from '@/lib/types'

export default function Home() {
  const { pins, addPin, isLoaded, error } = usePins()
  const [modalPosition, setModalPosition] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null)

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setSelectedPin(null)
    setModalPosition({ lat, lng })
  }, [])

  const handlePinClick = useCallback((pin: Pin) => {
    setModalPosition(null)
    setSelectedPin(pin)
  }, [])

  const handleCloseOverlay = useCallback(() => {
    setSelectedPin(null)
  }, [])

  const handleSubmit = (message: string, category: PinCategory, author: string) => {
    if (!modalPosition) return
    void addPin({
      lat: modalPosition.lat,
      lng: modalPosition.lng,
      message,
      author,
      category,
    })
    setModalPosition(null)
  }

  const handleSharePin = useCallback(async (pin: Pin) => {
    const url = `${window.location.origin}/pin/${pin.id}`

    // 모바일 브라우저의 네이티브 공유 시트를 우선 사용합니다.
    if (navigator.share) {
      try {
        await navigator.share({
          title: '여기낙서 공유',
          text: `${pin.author || '익명'}님의 낙서`,
          url,
        })
        return
      } catch {
        // 사용자가 공유를 취소하는 경우도 있으므로 조용히 폴백합니다.
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      toast({
        title: '공유 링크가 복사되었습니다',
        description: '다른 사람에게 붙여넣기 하시면 해당 위치로 바로 이동합니다.',
      })
    } catch {
      // clipboard API가 막힌 환경에서의 최소 폴백
      window.prompt('아래 링크를 복사해서 공유하세요.', url)
    }
  }, [])

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-4 pointer-events-none">
        <div className="flex items-center justify-between">
          <div className="pointer-events-auto bg-card/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg">
            <h1 className="text-lg font-bold text-card-foreground">
              <span className="text-primary">여기</span>낙서
            </h1>
          </div>
          <div className="pointer-events-auto bg-card/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-medium text-card-foreground">{pins.length}개의 낙서</span>
          </div>
        </div>
      </header>

      {/* Map */}
      <div className="absolute inset-0">
        {isLoaded && (
          <KakaoMap
            pins={pins}
            onMapClick={handleMapClick}
            onPinClick={handlePinClick}
            selectedPin={selectedPin}
            onCloseOverlay={handleCloseOverlay}
            onSharePin={handleSharePin}
          />
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="absolute top-16 left-4 right-4 z-10">
          <div className="bg-destructive/90 text-destructive-foreground rounded-2xl px-4 py-2 shadow-lg text-sm">
            Firestore 연결 오류: {error}
          </div>
        </div>
      )}

      {/* Floating action hint */}
      {pins.length === 0 && !modalPosition && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-card/95 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg animate-bounce">
            <p className="text-sm text-card-foreground">지도를 탭해서 낙서를 남겨보세요!</p>
          </div>
        </div>
      )}

      {/* Pin Modal */}
      {modalPosition && (
        <PinModal
          lat={modalPosition.lat}
          lng={modalPosition.lng}
          onClose={() => setModalPosition(null)}
          onSubmit={handleSubmit}
        />
      )}
    </main>
  )
}
