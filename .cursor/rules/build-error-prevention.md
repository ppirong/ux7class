# npm run build 오류 방지 및 해결 가이드

이 규칙은 Next.js 프로젝트에서 `npm run build` 과정에서 발생할 수 있는 오류를 방지하고, Vercel 배포 시 빌드 실패를 예방하기 위한 종합적인 가이드입니다.

## 🚨 빌드 오류 분류 및 해결 방법

### 1. TypeScript 관련 오류

#### 1.1 타입 단언(Type Assertion) 오류
**문제**: `FormData.get()` 결과를 부적절하게 타입 단언하는 경우
```typescript
// ❌ 잘못된 방법
const file = formData.get("file") as File;
const value = formData.get("value") as string;
```

**해결방법**: 적절한 타입 검증 후 사용
```typescript
// ✅ 올바른 방법
const file = formData.get("file");
if (!(file instanceof File)) {
  return NextResponse.json({ error: "파일이 필요합니다" }, { status: 400 });
}

const value = formData.get("value");
if (typeof value !== "string") {
  return NextResponse.json({ error: "값이 필요합니다" }, { status: 400 });
}
```

#### 1.2 환경변수 타입 오류
**문제**: 환경변수 접근 시 undefined 처리 부족
```typescript
// ❌ 잘못된 방법
const url = process.env.DATABASE_URL!;
```

**해결방법**: 환경변수 검증 추가
```typescript
// ✅ 올바른 방법
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL 환경변수가 설정되지 않았습니다");
}
```

### 2. Next.js 관련 오류

#### 2.1 Server/Client 컴포넌트 혼용 오류
**문제**: Server Component에서 Client 전용 기능 사용
```typescript
// ❌ 잘못된 방법 - Server Component에서 useState 사용
export default function ServerPage() {
  const [state, setState] = useState(false); // 오류!
  return <div>{state}</div>;
}
```

**해결방법**: 적절한 컴포넌트 분리
```typescript
// ✅ 올바른 방법
"use client";
export default function ClientPage() {
  const [state, setState] = useState(false);
  return <div>{state}</div>;
}
```

#### 2.2 이미지 최적화 경고
**문제**: `<img>` 태그 사용으로 인한 성능 경고
```typescript
// ❌ 경고 발생
<img src="/image.jpg" alt="설명" />
```

**해결방법**: Next.js Image 컴포넌트 사용
```typescript
// ✅ 최적화된 방법
import Image from "next/image";
<Image src="/image.jpg" alt="설명" width={500} height={300} />
```

#### 2.3 동적 이미지 src 처리
**외부 URL이나 동적 이미지의 경우**: next.config.js 설정 필요
```typescript
// next.config.js
const nextConfig = {
  images: {
    domains: ['example.com'], // 외부 도메인 허용
    unoptimized: true, // 빌드 시간 단축 (필요시)
  },
};
```

### 3. Vercel 배포 관련 오류

#### 3.1 환경변수 누락 오류
**문제**: 로컬에서는 동작하지만 Vercel에서 환경변수 누락
**해결방법**:
1. Vercel 대시보드에서 환경변수 설정
2. `.env.example` 파일로 필요한 환경변수 문서화
3. 빌드 시 환경변수 검증 추가

```typescript
// 환경변수 검증 유틸리티
function validateEnvVars() {
  const required = [
    'DATABASE_URL',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY'
  ];
  
  for (const envVar of required) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }
}
```

#### 3.2 Node.js 버전 불일치
**해결방법**: package.json에 engines 명시
```json
{
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=8.0.0"
  }
}
```

#### 3.3 파일 경로 대소문자 문제
**해결방법**: Git 설정 변경
```bash
git config core.ignorecase false
```

### 4. 데이터베이스 관련 오류

#### 4.1 Drizzle 스키마 동기화 오류
**해결방법**: 빌드 전 스키마 생성 확인
```json
{
  "scripts": {
    "build": "drizzle-kit generate && next build",
    "postinstall": "drizzle-kit generate"
  }
}
```

#### 4.2 데이터베이스 연결 오류
**해결방법**: 연결 상태 검증 추가
```typescript
// db 연결 테스트
export async function testDbConnection() {
  try {
    await db.execute(sql`SELECT 1`);
    console.log("✅ 데이터베이스 연결 성공");
  } catch (error) {
    console.error("❌ 데이터베이스 연결 실패:", error);
    throw error;
  }
}
```

## 🛡️ 빌드 오류 방지 체크리스트

### 개발 시 확인사항
- [ ] TypeScript strict 모드 활성화 확인
- [ ] ESLint 오류 및 경고 모두 해결
- [ ] `<img>` 태그 대신 Next.js `<Image>` 컴포넌트 사용
- [ ] Server/Client 컴포넌트 적절히 분리
- [ ] 환경변수 접근 시 타입 안전성 확보
- [ ] FormData 처리 시 적절한 타입 검증

### 배포 전 확인사항
- [ ] `npm run build` 로컬에서 성공적으로 완료
- [ ] 모든 필요한 환경변수 Vercel에 설정
- [ ] package.json의 engines 필드 설정
- [ ] .env.example 파일 최신 상태 유지
- [ ] 데이터베이스 마이그레이션 완료

### Vercel 설정 확인사항
- [ ] 빌드 명령어: `npm run build`
- [ ] Node.js 버전 설정
- [ ] 환경변수 모두 설정
- [ ] 도메인 설정 (필요시)

## 🔧 자동화된 오류 방지

### 1. Pre-commit 훅 설정
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run lint && npm run type-check"
    }
  },
  "scripts": {
    "type-check": "tsc --noEmit",
    "lint": "next lint"
  }
}
```

### 2. GitHub Actions 빌드 검증
```yaml
name: Build Check
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
```

## 🚨 자주 발생하는 특정 오류 패턴

### 1. "Module not found" 오류
**원인**: 잘못된 import 경로 또는 대소문자 불일치
**해결**: 
- 경로 확인 및 수정
- 파일명 대소문자 일치 확인

### 2. "Cannot read properties of undefined" 오류
**원인**: 환경변수나 데이터 접근 시 undefined 처리 부족
**해결**:
- Optional chaining 사용: `data?.property`
- 기본값 설정: `data || defaultValue`

### 3. "Hydration failed" 오류
**원인**: Server/Client 렌더링 불일치
**해결**:
- ClientOnly 컴포넌트 사용
- useEffect 내에서 클라이언트 전용 로직 처리

## 📝 빌드 성공을 위한 코딩 규칙

### 1. TypeScript 엄격성
- `strict: true` 설정 유지
- `any` 타입 사용 금지
- 모든 함수 매개변수와 반환값 타입 명시

### 2. Next.js 최적화
- 동적 import 활용으로 번들 크기 최적화
- Image 컴포넌트 필수 사용
- 적절한 렌더링 전략 선택 (SSG/SSR/CSR)

### 3. 에러 처리
- 모든 async 함수에 try-catch 구문
- 사용자 친화적 에러 메시지 제공
- 로그 시스템 구축

이 규칙을 따르면 `npm run build` 오류를 현저히 줄일 수 있으며, Vercel 배포 시 안정적인 빌드를 보장할 수 있습니다.
