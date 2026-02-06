'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Pin } from '@/lib/types'
import { CATEGORY_CONFIG } from '@/lib/types'
import kakao from 'kakao.maps'

declare global {
  interface Window {
    kakao: typeof kakao
  }
}

declare namespace kakao.maps {
  class LatLng {
    constructor(lat: number, lng: number)
    getLat(): number
    getLng(): number
  }
  class Map {
    constructor(container: HTMLElement, options: { center: LatLng; level: number })
    getCenter(): LatLng
    setCenter(latlng: LatLng): void
    getLevel(): number
    setLevel(level: number): void
    panTo(latlng: LatLng): void
  }
  class Marker {
    constructor(options: { position: LatLng; map?: Map; image?: MarkerImage })
    setMap(map: Map | null): void
    getPosition(): LatLng
  }
  class MarkerImage {
    constructor(src: string, size: Size, options?: { offset: Point })
  }
  class Size {
    constructor(width: number, height: number)
  }
  class Point {
    constructor(x: number, y: number)
  }
  class CustomOverlay {
    constructor(options: { content: string | HTMLElement; position: LatLng; map?: Map; yAnchor?: number; xAnchor?: number; zIndex?: number })
    setMap(map: Map | null): void
    getPosition(): LatLng
  }
  namespace event {
    function addListener(target: unknown, type: string, handler: (e?: MouseEvent) => void): void
  }
  namespace services {
    class Geocoder {
      coord2Address(lng: number, lat: number, callback: (result: { address: { address_name: string } }[], status: string) => void): void
    }
    const Status: { OK: string }
  }
}

interface KakaoMapProps {
  pins: Pin[]
  onMapClick: (lat: number, lng: number) => void
  onPinClick: (pin: Pin) => void
  selectedPin: Pin | null
  onCloseOverlay: () => void
  onSharePin?: (pin: Pin) => void
}

function escapeHtml(input: string) {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function KakaoMap({ pins, onMapClick, onPinClick, selectedPin, onCloseOverlay, onSharePin }: KakaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<kakao.maps.Map | null>(null)
  const markersRef = useRef<kakao.maps.Marker[]>([])
  const overlayRef = useRef<kakao.maps.CustomOverlay | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  const createMarkerImage = useCallback((category: Pin['category']) => {
    const config = CATEGORY_CONFIG[category]
    const canvas = document.createElement('canvas')
    canvas.width = 40
    canvas.height = 48
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    // Draw pin shape
    ctx.beginPath()
    ctx.moveTo(20, 48)
    ctx.bezierCurveTo(20, 48, 4, 30, 4, 18)
    ctx.arc(20, 18, 16, Math.PI, 0, false)
    ctx.bezierCurveTo(36, 30, 20, 48, 20, 48)
    ctx.fillStyle = config.color
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw emoji
    ctx.font = '16px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(config.emoji, 20, 18)

    const dataUrl = canvas.toDataURL()
    const imageSize = new window.kakao.maps.Size(40, 48)
    const imageOption = { offset: new window.kakao.maps.Point(20, 48) }
    return new window.kakao.maps.MarkerImage(dataUrl, imageSize, imageOption)
  }, [])

  // Initialize map
  useEffect(() => {
    const script = document.createElement('script')
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY}&autoload=false&libraries=services`
    script.async = true

    script.onload = () => {
      window.kakao.maps.load(() => {
        if (!mapRef.current) return

        // Default to Seoul City Hall
        const defaultCenter = new window.kakao.maps.LatLng(37.5665, 126.978)
        
        const map = new window.kakao.maps.Map(mapRef.current, {
          center: defaultCenter,
          level: 3,
        })

        mapInstanceRef.current = map
        setIsLoaded(true)

        // Try to get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords
              const userLocation = new window.kakao.maps.LatLng(latitude, longitude)
              map.setCenter(userLocation)
            },
            () => {
              // Keep default location on error
            }
          )
        }

        // Map click handler
        window.kakao.maps.event.addListener(map, 'click', (mouseEvent: { latLng: kakao.maps.LatLng }) => {
          const lat = mouseEvent.latLng.getLat()
          const lng = mouseEvent.latLng.getLng()
          onMapClick(lat, lng)
        })
      })
    }

    document.head.appendChild(script)

    return () => {
      script.remove()
    }
  }, [onMapClick])

  // Update markers when pins change
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    // Add new markers
    pins.forEach((pin) => {
      const position = new window.kakao.maps.LatLng(pin.lat, pin.lng)
      const markerImage = createMarkerImage(pin.category)
      
      const marker = new window.kakao.maps.Marker({
        position,
        map: mapInstanceRef.current!,
        ...(markerImage && { image: markerImage }),
      })

      window.kakao.maps.event.addListener(marker, 'click', () => {
        onPinClick(pin)
      })

      markersRef.current.push(marker)
    })
  }, [pins, isLoaded, createMarkerImage, onPinClick])

  // Show overlay for selected pin
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return

    // Remove existing overlay
    if (overlayRef.current) {
      overlayRef.current.setMap(null)
      overlayRef.current = null
    }

    if (!selectedPin) return

    const config = CATEGORY_CONFIG[selectedPin.category]
    const date = new Date(selectedPin.createdAt)
    const formattedDate = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`

    const content = document.createElement('div')
    const safeMessage = escapeHtml(String(selectedPin.message ?? ''))
    const safeAuthor = escapeHtml(String((selectedPin as any).author ?? '익명'))

    content.innerHTML = `
      <div class="pin-overlay" style="
        background: white;
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        min-width: 200px;
        max-width: 280px;
        position: relative;
        transform: translateY(-10px);
      ">
        <button class="close-btn" style="
          position: absolute;
          top: 8px;
          right: 8px;
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: #666;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">×</button>
        <div style="
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        ">
          <span style="
            background: ${config.color}20;
            padding: 4px 8px;
            border-radius: 20px;
            font-size: 12px;
          ">${config.emoji} ${config.label}</span>
          <span style="font-size: 11px; color: #888;">${formattedDate}</span>
        </div>
        <div style="
          font-size: 12px;
          color: #666;
          margin-bottom: 8px;
        ">작성자: ${safeAuthor}</div>
        <p style="
          margin: 0;
          font-size: 15px;
          line-height: 1.5;
          color: #333;
          word-break: keep-all;
        ">${safeMessage}</p>

        <div style="margin-top: 12px; display: flex; gap: 8px;">
          <button class="share-btn" style="
            flex: 1;
            border: 1px solid rgba(0,0,0,0.12);
            background: rgba(0,0,0,0.02);
            padding: 8px 10px;
            border-radius: 10px;
            font-size: 13px;
            cursor: pointer;
          ">공유하기</button>
        </div>
        <div style="
          width: 0;
          height: 0;
          border-left: 10px solid transparent;
          border-right: 10px solid transparent;
          border-top: 10px solid white;
          position: absolute;
          bottom: -10px;
          left: 50%;
          transform: translateX(-50%);
        "></div>
      </div>
    `

    const closeBtn = content.querySelector('.close-btn')
    closeBtn?.addEventListener('click', () => {
      onCloseOverlay()
    })

    const shareBtn = content.querySelector('.share-btn')
    shareBtn?.addEventListener('click', () => {
      onSharePin?.(selectedPin)
    })

    const position = new window.kakao.maps.LatLng(selectedPin.lat, selectedPin.lng)
    const overlay = new window.kakao.maps.CustomOverlay({
      content,
      position,
      map: mapInstanceRef.current,
      yAnchor: 1.3,
      xAnchor: 0.5,
      zIndex: 10,
    })

    overlayRef.current = overlay
    mapInstanceRef.current.panTo(position)
  }, [selectedPin, isLoaded, onCloseOverlay, onSharePin])

  return (
    <div ref={mapRef} className="w-full h-full" />
  )
}
