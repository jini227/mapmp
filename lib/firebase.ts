import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

/**
 * Firebase Client SDK 초기화 (브라우저용)
 * - Next.js(App Router) 환경에서 중복 초기화를 방지하기 위해 getApps()로 가드합니다.
 * - 모든 값은 NEXT_PUBLIC_ 로 시작하는 환경변수로 주입합니다.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// firebase config 누락 시 런타임에서 빠르게 알아차리도록 합니다.
for (const [k, v] of Object.entries(firebaseConfig)) {
  if (!v) {
    // eslint-disable-next-line no-console
    console.warn(`[firebase] Missing env: ${k}`)
  }
}

export const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig)
export const db = getFirestore(app)
