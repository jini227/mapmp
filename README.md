# 여기낙서 (Location-based Anonymous Notes)

이 프로젝트는 **카카오 지도 위에 익명 낙서를 남기고**, 다른 사용자와 **실시간으로 공유**할 수 있는 Next.js 앱입니다.

## 1) 실행 전 준비

### 1-1. Kakao Maps API Key
`.env.local`에 아래 값을 넣어주세요.

```bash
NEXT_PUBLIC_KAKAO_MAP_API_KEY=YOUR_KAKAO_KEY
```

### 1-2. Firebase (Cloud Firestore)

1. Firebase Console에서 프로젝트를 생성합니다.
2. **Firestore Database**를 생성/활성화합니다.
3. 프로젝트 설정 > **앱 추가(Web)**에서 Firebase Config 값을 확보합니다.
4. `.env.local`에 아래 변수를 추가합니다.

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 1-3. 권장 Firestore 규칙

현재 요구사항이 “누구나 작성하고 누구나 볼 수 있게”이므로, 개발/데모 단계에서는 아래처럼 열어둘 수 있습니다.
다만 운영 환경에서는 악용 가능성이 커서 최소한의 제약(레이트리밋, 인증, 금칙어, reCAPTCHA 등)을 권장합니다.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pins/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly([
        'lat', 'lng', 'message', 'author', 'category', 'createdAt'
      ]);
      allow delete: if false; // 삭제는 현재 UI/요구사항에 없음
      allow update: if false;
    }
  }
}
```

## 2) 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000` 접속합니다.

## 3) 기능

- **낙서 작성**: 지도 클릭 → 작성자/카테고리/메시지 입력 → Firestore 저장
- **실시간 동기화**: Firestore `onSnapshot`으로 모든 사용자에게 즉시 반영
- **공유 링크**: 핀 오버레이의 “공유하기” 버튼 → `/pin/[id]` 링크 생성
- **공유 페이지**: 링크로 접속 시 해당 위치의 지도와 해당 핀만 표시
