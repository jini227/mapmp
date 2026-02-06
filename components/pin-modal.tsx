'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { CATEGORY_CONFIG, type PinCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

interface PinModalProps {
  lat: number
  lng: number
  onClose: () => void
  onSubmit: (message: string, category: PinCategory, author: string) => void
}

export function PinModal({ lat, lng, onClose, onSubmit }: PinModalProps) {
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState<PinCategory>('tip')
  const [author, setAuthor] = useState('익명')

  const handleSubmit = () => {
    if (!message.trim()) return
    onSubmit(message.trim(), category, author.trim() || '익명')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div 
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-md bg-card rounded-t-3xl sm:rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-card-foreground">새 낙서 남기기</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80 transition-colors"
            aria-label="닫기"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="text-xs text-muted-foreground mb-4 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>{lat.toFixed(5)}, {lng.toFixed(5)}</span>
        </div>

        <div className="mb-4">
          <label className="text-sm font-medium text-card-foreground mb-2 block">작성자</label>
          <Input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="익명"
            className="bg-muted border-0 focus-visible:ring-primary"
            maxLength={20}
          />
          <p className="text-xs text-muted-foreground mt-1">최대 20자, 비우면 익명으로 저장됩니다.</p>
        </div>

        <div className="mb-4">
          <label className="text-sm font-medium text-card-foreground mb-2 block">카테고리</label>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(CATEGORY_CONFIG) as [PinCategory, typeof CATEGORY_CONFIG[PinCategory]][]).map(([key, config]) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={cn(
                  'px-3 py-2 rounded-full text-sm font-medium transition-all',
                  'border-2',
                  category === key 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-transparent bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {config.emoji} {config.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="text-sm font-medium text-card-foreground mb-2 block">메시지</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="여기에 낙서를 남겨보세요..."
            className="resize-none h-24 bg-muted border-0 focus-visible:ring-primary"
            maxLength={200}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">{message.length}/200</p>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 bg-transparent"
            onClick={onClose}
          >
            취소
          </Button>
          <Button 
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleSubmit}
            disabled={!message.trim()}
          >
            낙서하기
          </Button>
        </div>
      </div>
    </div>
  )
}
