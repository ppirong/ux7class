# Gmail OAuth2 이메일 서비스 설정 가이드

이 가이드는 Gmail OAuth2를 사용하여 이메일을 발송하는 설정 방법을 설명합니다.

## 1. Google Cloud Console 설정

### Step 1: 프로젝트 생성
1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. 프로젝트 이름: "아이따셔-이메일-서비스" (예시)

### Step 2: Gmail API 활성화
1. 좌측 메뉴에서 "API 및 서비스" > "라이브러리" 선택
2. "Gmail API" 검색
3. Gmail API 클릭 후 "사용" 버튼 클릭

### Step 3: OAuth 2.0 클라이언트 ID 생성
1. 좌측 메뉴에서 "API 및 서비스" > "사용자 인증 정보" 선택
2. "사용자 인증 정보 만들기" > "OAuth 클라이언트 ID" 선택
3. 애플리케이션 유형: "웹 애플리케이션" 선택
4. 이름: "아이따셔-웹앱" (예시)
5. 승인된 리디렉션 URI: `https://developers.google.com/oauthplayground` 추가
6. "만들기" 클릭
7. **클라이언트 ID**와 **클라이언트 시크릿** 저장

### Step 4: OAuth 동의 화면 설정
1. 좌측 메뉴에서 "API 및 서비스" > "OAuth 동의 화면" 선택
2. 사용자 유형: "외부" 선택 (개인 Gmail 계정 사용 시)
3. 앱 정보 입력:
   - 앱 이름: "아이따셔 이메일 서비스"
   - 사용자 지원 이메일: 본인의 Gmail 주소
   - 개발자 연락처 정보: 본인의 Gmail 주소
4. 범위 추가:
   - `https://www.googleapis.com/auth/gmail.send` 추가
5. 테스트 사용자에 본인의 Gmail 주소 추가

## 2. Refresh Token 획득

### Step 1: OAuth Playground 접속
1. [Google OAuth Playground](https://developers.google.com/oauthplayground/) 접속

### Step 2: OAuth Playground 설정
1. 우측 상단 톱니바퀴 아이콘 클릭
2. "Use your own OAuth credentials" 체크
3. **OAuth Client ID**: Step 3에서 생성한 클라이언트 ID 입력
4. **OAuth Client secret**: Step 3에서 생성한 클라이언트 시크릿 입력

### Step 3: 권한 부여
1. 좌측 "Select & authorize APIs" 섹션에서
2. "Gmail API v1"을 찾아 확장
3. `https://www.googleapis.com/auth/gmail.send` 선택
4. "Authorize APIs" 버튼 클릭
5. Google 계정으로 로그인 및 권한 승인

### Step 4: Refresh Token 생성
1. "Exchange authorization code for tokens" 버튼 클릭
2. **Refresh token** 값 복사 및 저장

## 3. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성 또는 기존 파일에 추가:

```env
# Gmail OAuth2 설정
GMAIL_USER=ppirongjsp@gmail.com
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REFRESH_TOKEN=your_refresh_token_here
```

### 환경 변수 설명
- `GMAIL_USER`: 이메일을 발송할 Gmail 주소
- `GOOGLE_CLIENT_ID`: Google Cloud Console에서 생성한 클라이언트 ID
- `GOOGLE_CLIENT_SECRET`: Google Cloud Console에서 생성한 클라이언트 시크릿
- `GOOGLE_REFRESH_TOKEN`: OAuth Playground에서 생성한 Refresh Token

## 4. 배포 환경 설정

### Vercel 배포 시
1. Vercel 대시보드에서 프로젝트 선택
2. "Settings" > "Environment Variables" 이동
3. 위의 4개 환경 변수를 모두 추가

### 기타 배포 플랫폼
각 플랫폼의 환경 변수 설정 방법에 따라 동일한 환경 변수들을 설정

## 5. 테스트

### 로컬 테스트
```bash
npm run dev
```

견적 요청 폼에서 테스트 이메일 발송 확인

### 환경 변수 확인
개발자 도구 콘솔에서 다음과 같은 로그 확인:
- ✅ Gmail OAuth2 설정 확인됨
- ✅ 관리자 이메일 발송 성공!
- ✅ 사용자 이메일 발송 성공!

## 6. 보안 주의사항

1. **환경 변수 보안**: `.env.local` 파일을 Git에 커밋하지 마세요
2. **클라이언트 시크릿 보호**: 클라이언트 시크릿을 클라이언트 측 코드에 노출하지 마세요
3. **Refresh Token 관리**: Refresh Token을 안전하게 보관하고 정기적으로 갱신하세요
4. **API 할당량**: Gmail API 사용량을 모니터링하세요

## 7. 문제 해결

### `unauthorized_client` 오류 해결
이 오류는 가장 흔히 발생하는 문제입니다. 다음 단계를 순서대로 확인하세요:

#### Step 1: Google Cloud Console 설정 재확인
1. **OAuth 클라이언트 ID 설정**:
   - [Google Cloud Console](https://console.cloud.google.com/) → API 및 서비스 → 사용자 인증 정보
   - 생성한 OAuth 클라이언트 ID 클릭
   - **승인된 리디렉션 URI**에 `https://developers.google.com/oauthplayground` 가 정확히 입력되어 있는지 확인
   - 저장 후 몇 분 기다리기 (설정 적용 시간 필요)

#### Step 2: OAuth 동의 화면 확인
1. Google Cloud Console → API 및 서비스 → OAuth 동의 화면
2. **앱 승인 상태** 확인:
   - 테스트 모드: 테스트 사용자에 본인 Gmail 주소 추가
   - 배포 모드: Google 승인 필요 (개인 프로젝트는 테스트 모드 권장)
3. **범위(Scope)** 확인:
   - `https://www.googleapis.com/auth/gmail.send` 가 추가되어 있는지 확인

#### Step 3: Refresh Token 재생성
기존 Refresh Token이 만료되었을 가능성이 높습니다. 새로 생성하세요:

1. [OAuth Playground](https://developers.google.com/oauthplayground/) 재접속
2. 우측 톱니바퀴 → "Use your own OAuth credentials" 체크
3. 최신 클라이언트 ID와 시크릿 재입력
4. Gmail API 범위 선택 → Authorize APIs
5. **새로운 Refresh Token 생성**
6. 환경 변수 `GOOGLE_REFRESH_TOKEN` 업데이트

#### Step 4: 환경 변수 재확인
```env
# 모든 값이 정확히 설정되어 있는지 확인
GMAIL_USER=ppirongjsp@gmail.com
GOOGLE_CLIENT_ID=1234567890-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
GOOGLE_REFRESH_TOKEN=1//04abcdefg-hijklmnopqrstuvwxyz
```

### 기타 오류 해결

#### `invalid_grant` 오류
- **원인**: Refresh Token 만료 또는 잘못된 토큰
- **해결**: Step 3의 Refresh Token 재생성 과정 수행

#### `insufficient_scope` 오류
- **원인**: Gmail 전송 권한 없음
- **해결**: OAuth 동의 화면에서 `gmail.send` 범위 추가

#### `API_KEY_INVALID` 오류
- **원인**: 클라이언트 ID 또는 시크릿 오류
- **해결**: Google Cloud Console에서 정확한 값 재복사

#### 연결 타임아웃
- **원인**: 네트워크 또는 방화벽 문제
- **해결**: Gmail API 활성화 상태 재확인

### 디버깅 팁

1. **콘솔 로그 확인**: 개발자 도구에서 상세한 오류 메시지 확인
2. **단계별 테스트**: `/api/test-email` 엔드포인트로 연결 테스트
3. **환경 분리**: 로컬과 배포 환경의 환경 변수가 동일한지 확인

### 인증 오류
- OAuth 동의 화면에서 앱 상태가 "테스트"인 경우, 테스트 사용자에 본인 이메일이 추가되었는지 확인
- 클라이언트 ID, 시크릿, Refresh Token이 정확한지 확인

### API 할당량 초과
- Google Cloud Console에서 Gmail API 할당량 확인
- 필요시 할당량 증가 요청

### 이메일 발송 실패
- GMAIL_USER 주소가 OAuth 인증에 사용한 계정과 동일한지 확인
- Refresh Token이 만료되지 않았는지 확인

## 8. 기존 Resend에서 마이그레이션

기존 Resend 설정에서 Gmail OAuth2로 마이그레이션하는 경우:

1. 기존 `RESEND_API_KEY` 환경 변수 제거
2. 새로운 Gmail OAuth2 환경 변수 추가
3. 이메일 서비스 코드가 자동으로 새로운 설정을 사용

변경사항이 즉시 적용되며, 이메일 발송 기능은 동일하게 작동합니다.
