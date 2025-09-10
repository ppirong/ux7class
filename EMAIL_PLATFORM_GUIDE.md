# 이메일 발송 플랫폼 가이드

Daum 메일 2단계 인증 문제 해결을 위한 대안 플랫폼들을 소개합니다.

## 🏆 추천 플랫폼

### 1. **Resend** (가장 추천)
- **웹사이트**: https://resend.com
- **특징**: 개발자를 위한 이메일 API
- **무료 플랜**: 월 3,000통, 무제한 도메인
- **가격**: $20/월 (50,000통)

**장점:**
- ✅ 간단한 API 설정
- ✅ Next.js 공식 지원
- ✅ 높은 전송률
- ✅ 실시간 분석
- ✅ TypeScript 지원

**설정 방법:**
```bash
npm install resend
```

```javascript
// 환경 변수
RESEND_API_KEY="your_api_key"

// 코드 예시
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'onboarding@resend.dev',
  to: ['ppirongjsp@gmail.com'],
  subject: '견적 요청',
  html: '<p>견적 요청 내용...</p>',
});
```

### 2. **SendGrid**
- **웹사이트**: https://sendgrid.com
- **무료 플랜**: 월 100통
- **가격**: $19.95/월 (40,000통)

**장점:**
- ✅ 높은 신뢰성
- ✅ 상세한 분석
- ✅ 템플릿 엔진
- ✅ 글로벌 인프라

### 3. **Mailgun**
- **웹사이트**: https://www.mailgun.com
- **무료 플랜**: 3개월간 월 5,000통
- **가격**: $35/월 (50,000통)

**장점:**
- ✅ 강력한 API
- ✅ 로그 및 이벤트 추적
- ✅ 이메일 검증
- ✅ EU 리전 지원

### 4. **EmailJS** (클라이언트 사이드)
- **웹사이트**: https://www.emailjs.com
- **무료 플랜**: 월 200통
- **가격**: $15/월 (1,000통)

**장점:**
- ✅ 서버 없이 클라이언트에서 직접 발송
- ✅ 간단한 설정
- ✅ Gmail 연동 가능

### 5. **Amazon SES**
- **웹사이트**: https://aws.amazon.com/ses/
- **가격**: $0.10 per 1,000 emails

**장점:**
- ✅ 매우 저렴
- ✅ AWS 생태계
- ✅ 높은 확장성

## 🎯 견적 요청 시스템에 가장 적합한 선택

### **Resend 추천 이유:**
1. **간단한 설정**: API 키만으로 즉시 사용 가능
2. **높은 전송률**: 99% 이상의 전송 성공률
3. **개발자 친화적**: Next.js, TypeScript 완벽 지원
4. **충분한 무료 플랜**: 월 3,000통 (견적 요청 시스템에 충분)
5. **실시간 모니터링**: 이메일 전송 상태 실시간 확인

## 🔧 Resend 설정 가이드

### 1단계: 계정 생성 및 API 키 발급
1. https://resend.com 회원가입
2. Dashboard에서 API Key 생성
3. 도메인 인증 (선택사항, 더 높은 전송률을 위해 권장)

### 2단계: 패키지 설치
```bash
npm install resend
```

### 3단계: 환경 변수 설정
```env
# .env.local
RESEND_API_KEY="re_your_api_key_here"
```

### 4단계: 코드 구현
```javascript
// src/lib/email-service-resend.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendQuoteRequestEmail(data) {
  try {
    const result = await resend.emails.send({
      from: 'noreply@yourdomain.com', // 인증된 도메인 또는 onboarding@resend.dev
      to: ['ppirongjsp@gmail.com', 'ppirong@daum.net'],
      subject: `[견적 요청] ${data.projectName} - ${data.requesterName}`,
      html: `
        <h2>새로운 견적 요청이 접수되었습니다</h2>
        <h3>요청자 정보</h3>
        <p>이름: ${data.requesterName}</p>
        <p>전화번호: ${data.requesterPhone}</p>
        <p>이메일: ${data.requesterEmail || '미제공'}</p>
        
        <h3>공사 정보</h3>
        <p>공사명: ${data.projectName}</p>
        <p>현장 위치: ${data.siteLocation}</p>
        <p>공사 기간: ${data.constructionPeriod}</p>
        
        <h3>상세 내용</h3>
        <p>시공 범위: ${data.constructionScope}</p>
        <p>공사 물량: ${data.constructionVolume}</p>
        <p>시공 단열재: ${data.insulationMaterial || '미지정'}</p>
        <p>요청사항: ${data.specialRequirements || '없음'}</p>
      `,
    });

    return { success: true, messageId: result.data.id };
  } catch (error) {
    console.error('Resend 이메일 발송 실패:', error);
    return { success: false, error };
  }
}
```

## 💰 비용 비교 (월 기준)

| 플랫폼 | 무료 플랜 | 유료 플랜 (기본) | 특징 |
|--------|-----------|------------------|------|
| **Resend** | 3,000통 | $20 (50,000통) | 개발자 친화적 |
| SendGrid | 100통 | $19.95 (40,000통) | 기업용 기능 |
| Mailgun | 5,000통 (3개월) | $35 (50,000통) | 강력한 API |
| EmailJS | 200통 | $15 (1,000통) | 클라이언트 사이드 |
| Amazon SES | - | $0.10 (1,000통) | 가장 저렴 |

## 🚀 즉시 적용 가능한 해결책

견적 요청 시스템의 경우 **Resend**를 사용하는 것이 가장 효율적입니다:

1. **설정 시간**: 10분 이내
2. **무료 플랜**: 월 3,000통 (충분)
3. **안정성**: 99%+ 전송률
4. **지원**: 한국어 지원, 24/7 고객지원

더 자세한 구현 방법이 필요하시면 말씀해 주세요!
