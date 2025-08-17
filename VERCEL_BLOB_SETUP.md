# Vercel Blob Storage 설정 가이드

## 1. Vercel Blob Storage 활성화

1. [Vercel 대시보드](https://vercel.com/dashboard)에 로그인
2. 프로젝트 선택
3. **Storage** 탭으로 이동
4. **Blob** 선택하고 **Create Database** 클릭
5. 데이터베이스 이름 설정 후 생성

## 2. API 토큰 설정

1. 생성된 Blob Storage 설정 페이지에서 **환경 변수** 섹션 확인
2. `BLOB_READ_WRITE_TOKEN` 값을 복사
3. 프로젝트의 `.env.local` 파일에 추가:

```bash
# .env.local
BLOB_READ_WRITE_TOKEN=your_blob_read_write_token_here
```

## 3. 기존 파일 마이그레이션

### 3.1 먼저 Dry Run으로 테스트

환경 변수 설정 후, 실제 마이그레이션 전에 어떤 파일들이 마이그레이션될지 확인:

```bash
npm run migrate:blob:dry-run
```

### 3.2 실제 마이그레이션 실행

Dry Run 결과를 확인한 후, 실제 마이그레이션 실행:

```bash
npm run migrate:blob
```

## 4. 확인사항

- ✅ Vercel Blob Storage 활성화됨
- ✅ `BLOB_READ_WRITE_TOKEN` 환경 변수 설정됨
- ✅ 기존 파일들이 Blob Storage로 마이그레이션됨
- ✅ 새로운 업로드가 Blob Storage를 사용함

## 5. 마이그레이션 후 작업

마이그레이션이 완료되면:
1. `public/uploads` 폴더의 파일들을 삭제해도 됩니다
2. 모든 이미지/비디오 URL이 Blob Storage URL로 변경됩니다
3. 더 빠른 로딩 속도와 CDN 혜택을 받을 수 있습니다

## 주의사항

- 마이그레이션 전에 데이터베이스 백업을 권장합니다
- 마이그레이션 중에는 파일 업로드를 중단해주세요
- 마이그레이션 후 모든 기능이 정상 작동하는지 확인해주세요
