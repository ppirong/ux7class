# Resend 이메일 서비스 설정 가이드

## 개요
견적 요청이 완료되면 Resend를 통해 ppirongjsp@gmail.com으로 자동 이메일이 발송됩니다.

## 🎉 이미 구현됨!
이 프로젝트는 이미 Resend 이메일 서비스로 업데이트되었습니다. 기존 Gmail 방식에서 Resend로 완전히 변경되었습니다.

## 설정 단계

### 1. Resend 계정 생성 및 API 키 발급
1. [Resend](https://resend.com)에 가입
2. Dashboard에서 API Keys 생성
3. Domain 인증 (권장: 실제 도메인 사용)

### 2. 환경변수 설정
`.env.local` 파일에 다음 환경변수를 추가하세요:

```bash
# Resend API 키
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 3. 도메인 설정 (프로덕션용)
현재 코드에서는 `noreply@warm-it-is.com`을 사용하고 있습니다.
실제 운영시에는 다음 중 하나를 선택하세요:

**옵션 1: 실제 도메인 사용 (권장)**
- Resend에서 실제 도메인을 인증
- `from` 주소를 인증된 도메인으로 변경

**옵션 2: Resend 샌드박스 도메인 사용**
```typescript
from: 'onboarding@resend.dev' // 테스트용
```

### 4. 이메일 수신자 설정
현재 ppirongjsp@gmail.com으로 설정되어 있습니다.
수신자 변경이 필요한 경우 `src/lib/email-service-resend.ts`에서 수정하세요:

```typescript
to: ['ppirongjsp@gmail.com'], // 수신자 이메일 주소
```

## 이메일 전송 프로세스

### 전송 시점
- 견적 요청 양식 제출 완료시
- 데이터베이스 저장 후 백그라운드에서 처리
- 이메일 발송 실패시에도 견적 요청은 정상 처리됨

### 이메일 내용
- 요청자 정보 (이름, 전화번호, 이메일)
- 공사 정보 (공사명, 위치, 기간, 범위, 물량)
- 단열재 및 특별 요청사항
- 요청 접수 일시

### 에러 처리
- 환경변수 미설정시: 콘솔 경고 후 건너뜀
- API 키 오류: 로그 출력 후 실패 반환
- 네트워크 오류: 재시도 없이 실패 처리

## 테스트 방법

### 1. 개발 환경에서 테스트
```bash
# 환경변수 설정 후
npm run dev

# 견적 요청 페이지에서 테스트 요청 제출
# http://localhost:3000/quote-request/create
```

### 2. 로그 확인
- 브라우저 개발자 도구 콘솔
- 서버 콘솔 (터미널)
- Resend Dashboard의 Email Logs

## 문제 해결

### 일반적인 오류

**1. API 키 오류**
```
Error: Invalid API key
```
- 환경변수 RESEND_API_KEY 확인
- API 키 유효성 검증

**2. 도메인 인증 오류**
```
Error: Domain not verified
```
- Resend에서 도메인 인증 완료 확인
- 또는 샌드박스 도메인 사용

**3. 이메일 전송 실패**
```
Error: Recipient email invalid
```
- 수신자 이메일 주소 확인
- 이메일 형식 검증

### 디버깅 팁
1. 환경변수 로드 확인: `console.log(process.env.RESEND_API_KEY)`
2. Resend Dashboard에서 전송 로그 확인
3. 네트워크 연결 상태 확인

## 추가 설정

### 이메일 템플릿 개선
더 예쁜 HTML 템플릿을 사용하려면:
1. React Email 또는 다른 템플릿 라이브러리 사용
2. HTML 템플릿 파일 별도 관리
3. 첨부파일 지원 추가

### 알림 개선
- 이메일 발송 성공/실패에 대한 토스트 알림 추가
- 관리자 대시보드에서 이메일 발송 상태 확인
- 재전송 기능 구현

## 보안 고려사항
- API 키는 절대 클라이언트에 노출하지 마세요
- 환경변수 파일(.env.local)은 git에 커밋하지 마세요
- 프로덕션에서는 환경변수를 안전하게 관리하세요
