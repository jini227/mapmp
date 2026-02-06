export interface Pin {
  id: string
  lat: number
  lng: number
  message: string
  author: string
  category: PinCategory
  createdAt: string
}

export type PinCategory = 'food' | 'tip' | 'warning' | 'fun' | 'question'

export const CATEGORY_CONFIG: Record<PinCategory, { emoji: string; label: string; color: string }> = {
  food: { emoji: '🍜', label: '맛집/음식', color: '#FF6B6B' },
  tip: { emoji: '💡', label: '꿀팁', color: '#4ECDC4' },
  warning: { emoji: '⚠️', label: '주의', color: '#FFE66D' },
  fun: { emoji: '😄', label: '재밌는거', color: '#A8E6CF' },
  question: { emoji: '❓', label: '질문', color: '#DDA0DD' },
}
