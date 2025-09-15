# Gmail App Password 이메일 서비스 설정 가이드 (OAuth2 대안)

OAuth2 설정이 복잡하거나 문제가 발생할 경우, Gmail App Password를 사용하는 더 간단한 방법입니다.

## ⚠️ 중요 사항

- **App Password 방식은 OAuth2보다 보안성이 낮습니다**
- **개인 프로젝트나 테스트 용도로만 권장합니다**
- **상업적 서비스에서는 OAuth2 사용을 강력히 권장합니다**

## 1. Google 계정 설정

### Step 1: 2단계 인증 활성화
1. [Google 계정 보안 페이지](https://myaccount.google.com/security) 접속
2. "Google에 로그인하는 방법" 섹션에서 "2단계 인증" 클릭
3. 2단계 인증이 비활성화되어 있다면 활성화
4. 전화번호 또는 Google Authenticator 앱으로 설정

### Step 2: App Password 생성
1. 2단계 인증 활성화 후, "앱 비밀번호" 클릭
2. "앱 선택" → "기타(맞춤 이름)" 선택
3. 이름 입력: "아이따셔 이메일 서비스" (예시)
4. "생성" 클릭
5. **16자리 앱 비밀번호 복사 및 안전하게 보관**
   - 예: `abcd efgh ijkl mnop` (공백 포함)
   - 이 비밀번호는 다시 볼 수 없으므로 즉시 저장

## 2. 환경 변수 설정

프로젝트 루트의 `.env.local` 파일에 추가:

```env
# Gmail App Password 설정
GMAIL_USER=ppirongjsp@gmail.com
GMAIL_APP_PASSWORD=abcdefghijklmnop
```

### 환경 변수 설명
- `GMAIL_USER`: 이메일을 발송할 Gmail 주소
- `GMAIL_APP_PASSWORD`: Step 2에서 생성한 16자리 앱 비밀번호 (공백 제거)

## 3. 코드 적용

### 현재 OAuth2 방식에서 App Password로 변경하려면:

`src/lib/email-service.ts` 파일의 import 부분을 수정:

```typescript
// OAuth2 방식 (현재)
import { sendQuoteRequestEmail, isEmailConfigured } from '@/lib/email-service'

// App Password 방식으로 변경
import { sendQuoteRequestEmailSimple as sendQuoteRequestEmail, isSimpleEmailConfigured as isEmailConfigured } from '@/lib/email-service-simple'
```

### 또는 Quote Request Actions에서 직접 변경:

`src/app/actions/quote-request-actions.ts`에서:

```typescript
// 기존
import { sendQuoteRequestEmail } from '@/lib/email-service'

// App Password 방식으로 변경
import { sendQuoteRequestEmailSimple as sendQuoteRequestEmail } from '@/lib/email-service-simple'
```

## 4. 테스트

### 로컬 테스트
```bash
npm run dev
```

브라우저에서 접속:
- OAuth2 테스트: `http://localhost:3000/api/test-email`
- App Password 테스트: `http://localhost:3000/api/test-email-simple`

### 견적 요청 폼 테스트
견적 요청 폼에서 실제 이메일 발송 테스트

## 5. 배포 환경 설정

### Vercel 배포 시
1. Vercel 대시보드에서 프로젝트 선택
2. "Settings" > "Environment Variables" 이동
3. 환경 변수 추가:
   - `GMAIL_USER`: ppirongjsp@gmail.com
   - `GMAIL_APP_PASSWORD`: 생성한 16자리 앱 비밀번호

## 6. 보안 주의사항

1. **앱 비밀번호 보호**: `.env.local` 파일을 Git에 커밋하지 마세요
2. **정기적 교체**: 보안상 앱 비밀번호를 주기적으로 재생성하세요
3. **최소 권한**: 필요한 앱에만 비밀번호를 사용하세요
4. **로그 노출 방지**: 앱 비밀번호가 로그에 출력되지 않도록 주의하세요

## 7. 문제 해결

### "Invalid credentials" 오류
- 앱 비밀번호가 정확한지 확인 (16자리, 공백 제거)
- 2단계 인증이 활성화되어 있는지 확인
- Gmail 주소가 정확한지 확인

### "Less secure app access" 오류
- 2024년 이후 Google에서 "Less secure app access"를 완전히 차단
- 반드시 App Password를 사용해야 함
- 기존 계정 비밀번호로는 SMTP 접근 불가

### 이메일 발송 실패
- Gmail의 일일 발송 제한 확인 (개인 계정: 500통/일)
- SMTP 차단 여부 확인 (VPN, 방화벽 등)

## 8. OAuth2 vs App Password 비교

| 항목 | OAuth2 | App Password |
|------|--------|--------------|
| **보안성** | 높음 | 중간 |
| **설정 복잡도** | 복잡 | 간단 |
| **Google 권장** | ✅ 권장 | ⚠️ 제한적 사용 |
| **토큰 관리** | 자동 갱신 | 수동 관리 |
| **상업적 사용** | ✅ 적합 | ❌ 비권장 |
| **개발/테스트** | 가능 | ✅ 적합 |

## 9. 마이그레이션 경로

### 임시 사용 (App Password)
1. 현재 OAuth2 문제 해결을 위해 App Password 사용
2. 이메일 기능 정상 작동 확인

### 장기 사용 (OAuth2)
1. OAuth2 설정 문제 해결
2. 다시 OAuth2 방식으로 변경
3. App Password 삭제

App Password는 **임시 해결책**으로 사용하고, 가능한 한 빨리 OAuth2로 마이그레이션하는 것을 권장합니다.
