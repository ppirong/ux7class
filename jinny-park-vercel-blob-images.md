# Jinny Park 페이지 Vercel Blob 이미지 파일 목록

## 개요
jinny-park 페이지에서 사용되는 이미지들이 Vercel Blob Storage에 저장된 파일 정보입니다.
원본 파일들은 `/public/uploads/jinnypark/life/` 폴더에 있었으며, 이들이 Vercel Blob으로 마이그레이션되었습니다.

## Vercel Blob Storage 기본 URL
- Base URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/`

## 섹션별 이미지 파일 매핑

### Section 1 - 전공
- **section-1-1.png**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-1-1.png`
  - 원본 파일: `/public/uploads/jinnypark/life/section-1-1.png`

### Section 2 - 나의 취미와 관심사
- **section-2-1.png**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-1.png`
  - 원본 파일: `/public/uploads/jinnypark/life/section-2-1.png`

- **section-2-2.png**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-2.png`
  - 원본 파일: `/public/uploads/jinnypark/life/section-2-2.png`

- **section-2-3.png**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-3.png`
  - 원본 파일: `/public/uploads/jinnypark/life/section-2-3.png`

### Section 3 - 나의 삶을 이루는 것들
- **section-3-1.jpeg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-1.jpeg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-3-1.jpeg`

- **section-3-2.jpg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-2.jpg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-3-2.jpg`

- **section-3-3.png**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-3.png`
  - 원본 파일: `/public/uploads/jinnypark/life/section-3-3.png`

- **section-3-4.jpg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-4.jpg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-3-4.jpg`

### Section 4 - 내가 좋아하는 것들
- **section-4-1.jpg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-1.jpg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-4-1.jpg`

- **section-4-2.jpg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-2.jpg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-4-2.jpg`

- **section-4-3.jpg**
  - Vercel Blob URL: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-3.jpg`
  - 원본 파일: `/public/uploads/jinnypark/life/section-4-3.jpg`

### Section 5 - 삶의 이야기
- **이미지 없음** (빈 배열로 설정됨)

### Section 6 - 마무리 하며
- **이미지 없음** (빈 배열로 설정됨)

## 코드에서의 사용 방식

```typescript
// src/app/jinny-park/page.client.tsx의 100-121번째 줄
const sectionImages = {
  section1: ["https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-1-1.png"],
  section2: [
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-1.png",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-2.png", 
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-3.png"
  ],
  section3: [
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-1.jpeg",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-2.jpg",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-3.png",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-4.jpg"
  ],
  section4: [
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-1.jpg",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-2.jpg",
    "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-3.jpg"
  ],
  section5: [], // 이미지 없음
  section6: []  // 이미지 없음
};
```

## 마이그레이션 정보

### 마이그레이션 스크립트
- **파일**: `scripts/migrate-jinnypark-to-blob.ts`
- **용도**: `/public/uploads/jinnypark/life/` 폴더의 이미지들을 Vercel Blob Storage로 마이그레이션

### 마이그레이션 경로 패턴
- **로컬 경로**: `/public/uploads/jinnypark/life/{filename}`
- **Blob 경로**: `jinnypark/life/{filename}`
- **최종 URL**: `https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/{filename}`

## 파일 형식별 분류

### PNG 파일 (6개)
- section-1-1.png
- section-2-1.png
- section-2-2.png
- section-2-3.png
- section-3-3.png

### JPG/JPEG 파일 (6개)
- section-3-1.jpeg
- section-3-2.jpg
- section-3-4.jpg
- section-4-1.jpg
- section-4-2.jpg
- section-4-3.jpg

## 총 파일 수
- **전체**: 11개 이미지 파일
- **사용 중인 섹션**: 4개 (section1-4)
- **이미지 없는 섹션**: 2개 (section5-6)

## 참고사항
- 모든 이미지는 public access로 설정되어 있어 직접 URL로 접근 가능
- 데이터베이스에는 이미지 정보가 저장되지 않고, 코드에 하드코딩되어 있음
- ImageCarousel 컴포넌트를 통해 여러 이미지가 있는 섹션에서는 캐로셀 형태로 표시됨
