# Daum 메일 설정 가이드

견적 요청 이메일 발송을 위한 Daum 메일 설정 방법입니다.

## 📧 환경 변수 설정

`.env.local` 파일에 다음 내용을 추가하세요:

```env
# Daum 메일 설정
EMAIL_USER="ppirong@daum.com"
EMAIL_PASSWORD="your_daum_password"
```

## 🔧 Daum 메일 SMTP 설정

이 프로젝트는 다음 SMTP 설정을 사용합니다:

- **SMTP 서버**: smtp.daum.net
- **포트**: 465
- **보안**: SSL/TLS
- **인증**: 사용자명/비밀번호

## 📋 설정 단계

### 1. Daum 메일 계정 준비
- ppirong@daum.com 계정이 활성화되어 있어야 합니다
- 로그인이 정상적으로 되는지 확인하세요

### 2. 환경 변수 설정
```bash
# .env.local 파일 생성 또는 수정
echo 'EMAIL_USER="ppirong@daum.com"' >> .env.local
echo 'EMAIL_PASSWORD="your_actual_password"' >> .env.local
```

### 3. 애플리케이션 재시작
환경 변수를 변경한 후 Next.js 개발 서버를 재시작하세요:
```bash
npm run dev
```

## 🔍 테스트 방법

1. 견적 요청 페이지에서 테스트 요청 작성
2. 제출 후 다음 이메일 주소로 발송 확인:
   - ppirongjsp@gmail.com
   - ppirong@daum.net

## ⚠️ 주의사항

1. **비밀번호 보안**: 
   - `.env.local` 파일은 절대 git에 커밋하지 마세요
   - `.gitignore`에 포함되어 있는지 확인하세요

2. **SMTP 제한**:
   - Daum 메일은 일일 발송 제한이 있을 수 있습니다
   - 대량 발송이 필요한 경우 전용 이메일 서비스 고려

3. **인증 실패 해결 방법**:
   - Daum 계정에 로그인하여 SMTP 사용 가능 여부 확인
   - 보안 설정에서 "안전하지 않은 앱 허용" 설정 확인
   - 2단계 인증 사용 시 앱 비밀번호 생성 필요
   - 최근 로그인 기록이 없으면 한 번 웹에서 로그인 후 시도

4. **일반적인 오류 해결**:
   - `535 5.5.1 authentication failed`: 사용자명/비밀번호 확인
   - 방화벽에서 SMTP 포트(465) 차단 여부 확인
   - Daum 메일 서버 상태 확인 (일시적 장애 가능성)

## 🔧 대안 설정

Daum 메일 인증이 계속 실패하는 경우 다음 대안을 고려하세요:

### Gmail 사용 (앱 비밀번호 필요)
```env
EMAIL_USER="your_gmail@gmail.com"
EMAIL_PASSWORD="your_app_password"
```

그리고 `src/lib/email-service.ts`에서 설정 변경:
```javascript
// Gmail 설정
return nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})
```

### 네이버 메일 사용
```env
EMAIL_USER="your_id@naver.com"
EMAIL_PASSWORD="your_password"
```

```javascript
// 네이버 설정
return nodemailer.createTransport({
  host: 'smtp.naver.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})
```

## 📝 발송 이메일 내용

견적 요청 시 다음과 같은 이메일이 발송됩니다:

```
제목: [견적 요청] {프로젝트명} - {요청자명}
발송자: ppirong@daum.com
수신자: ppirongjsp@gmail.com, ppirong@daum.net

=== 요청자 정보 ===
이름: {요청자명}
전화번호: {핸드폰번호}
이메일: {이메일주소}
요청일시: {요청일시}

=== 공사 정보 ===
공사명: {공사명}
현장 위치: {현장위치}
공사 기간: {공사기간}

시공 범위:
{시공범위}

공사 물량:
{공사물량}

시공 단열재:
{단열재}

시공 요청사항:
{요청사항}
```
