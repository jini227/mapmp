'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Pin } from '@/lib/types'
import { db } from '@/lib/firebase'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore'

/**
 * 핀(낙서) 목록을 Firestore에서 실시간 구독합니다.
 * - 기존 localStorage 방식 제거
 * - 다른 사용자들이 동시에 남긴 낙서가 즉시 반영됩니다.
 */
export function usePins() {
  const [pins, setPins] = useState<Pin[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pinsQuery = useMemo(() => {
    // createdAt을 ISO 문자열로 저장하므로 문자열 정렬도 시간 순서와 동일합니다.
    return query(collection(db, 'pins'), orderBy('createdAt', 'asc'))
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(
      pinsQuery,
      (snapshot) => {
        const next: Pin[] = snapshot.docs
          .map((d) => {
            const data = d.data() as Omit<Pin, 'id'>
            // 방어적으로 필드 기본값을 넣어두면, 과거 데이터(필드 누락)도 안전하게 표시됩니다.
            return {
              id: d.id,
              lat: Number(data.lat),
              lng: Number(data.lng),
              message: String(data.message ?? ''),
              author: String((data as any).author ?? '익명'),
              category: (data as any).category,
              createdAt: String((data as any).createdAt ?? new Date(0).toISOString()),
            }
          })
          .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && !!p.category)
        setPins(next)
        setIsLoaded(true)
        setError(null)
      },
      (e) => {
        setError(e.message)
        setIsLoaded(true)
      },
    )

    return () => unsub()
  }, [pinsQuery])

  const addPin = useCallback(async (pin: Omit<Pin, 'id' | 'createdAt'>) => {
    const createdAt = new Date().toISOString()
    const docRef = await addDoc(collection(db, 'pins'), {
      ...pin,
      author: pin.author?.trim() ? pin.author.trim() : '익명',
      message: pin.message?.trim() ? pin.message.trim() : '',
      createdAt,
    })
    return { ...pin, id: docRef.id, createdAt }
  }, [])

  const deletePin = useCallback(async (id: string) => {
    await deleteDoc(doc(db, 'pins', id))
  }, [])

  return { pins, addPin, deletePin, isLoaded, error }
}
