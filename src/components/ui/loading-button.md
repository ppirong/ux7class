# LoadingButton 컴포넌트

contractor/3?tab=포트폴리오 페이지의 "포트폴리오 로딩 중" 디자인을 기반으로 제작된 로딩 버튼 컴포넌트입니다.

## 특징

- ✅ **PortfolioTab 스타일**: 기존 "포트폴리오 로딩 중" 디자인과 동일한 핑크색 스피너 적용
- ✅ **shadcn/ui 호환**: 기존 Button 컴포넌트와 동일한 API 및 스타일링
- ✅ **다양한 variant**: default, destructive, outline, secondary, ghost, link 지원
- ✅ **다양한 size**: sm, default, lg, icon 지원
- ✅ **커스터마이징**: 스피너 색상 및 로딩 텍스트 커스터마이징 가능
- ✅ **TypeScript**: 완전한 타입 안전성

## 설치

이미 프로젝트에 포함되어 있습니다. 다른 프로젝트에서 사용하려면:

```bash
# shadcn/ui가 설치되어 있는 프로젝트에서
cp src/components/ui/loading-button.tsx <your-project>/components/ui/
```

## 기본 사용법

```tsx
import { LoadingButton } from "@/components/ui/loading-button";

function MyComponent() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // 비동기 작업 수행
      await submitForm();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoadingButton
      loading={isLoading}
      loadingText="저장 중..."
      onClick={handleSubmit}
    >
      저장하기
    </LoadingButton>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `boolean` | `false` | 로딩 상태 |
| `loadingText` | `string` | `"로딩 중..."` | 로딩 중 표시할 텍스트 |
| `spinnerClassName` | `string` | - | 스피너에 적용할 추가 CSS 클래스 |
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link"` | `"default"` | 버튼 스타일 |
| `size` | `"sm" \| "default" \| "lg" \| "icon"` | `"default"` | 버튼 크기 |
| `asChild` | `boolean` | `false` | Radix UI Slot 사용 여부 |

모든 HTML button 속성과 shadcn/ui Button 컴포넌트의 props를 지원합니다.

## 다양한 Variant 예시

### Default
```tsx
<LoadingButton loading={isLoading} loadingText="처리 중...">
  기본 버튼
</LoadingButton>
```

### Destructive (삭제 등 위험한 작업)
```tsx
<LoadingButton 
  variant="destructive" 
  loading={isDeleting} 
  loadingText="삭제 중..."
>
  <Trash2 className="w-4 h-4" />
  삭제하기
</LoadingButton>
```

### Outline
```tsx
<LoadingButton 
  variant="outline" 
  loading={isDownloading} 
  loadingText="다운로드 중..."
>
  <Download className="w-4 h-4" />
  다운로드
</LoadingButton>
```

### Secondary
```tsx
<LoadingButton 
  variant="secondary" 
  loading={isSaving} 
  loadingText="저장 중..."
>
  <Save className="w-4 h-4" />
  저장하기
</LoadingButton>
```

## 크기 예시

```tsx
{/* Small */}
<LoadingButton size="sm" loading={isLoading}>Small</LoadingButton>

{/* Default */}
<LoadingButton loading={isLoading}>Default</LoadingButton>

{/* Large */}
<LoadingButton size="lg" loading={isLoading}>Large</LoadingButton>

{/* Icon only */}
<LoadingButton size="icon" loading={isLoading}>
  <Plus className="w-4 h-4" />
</LoadingButton>
```

## 커스텀 스피너 색상

```tsx
<LoadingButton
  loading={isLoading}
  loadingText="커스텀 로딩..."
  spinnerClassName="border-blue-400"
>
  커스텀 스피너
</LoadingButton>
```

## 실제 사용 사례

### 포트폴리오 업로드
```tsx
<LoadingButton
  loading={isUploading}
  loadingText="포트폴리오 업로드 중..."
  onClick={handleUpload}
  className="bg-gradient-to-r from-purple-600 to-blue-600"
>
  포트폴리오 업로드
</LoadingButton>
```

### 견적 요청
```tsx
<LoadingButton
  loading={isSubmitting}
  loadingText="견적 요청 중..."
  onClick={handleQuoteRequest}
  className="w-full"
>
  견적 요청하기
</LoadingButton>
```

### 파일 다운로드
```tsx
<LoadingButton
  variant="outline"
  loading={isDownloading}
  loadingText="파일 다운로드 중..."
  onClick={handleDownload}
  className="border-purple-500/30 text-purple-400"
>
  <Download className="w-4 h-4" />
  다운로드
</LoadingButton>
```

## 디자인 원칙

이 컴포넌트는 PortfolioTab의 로딩 상태에서 사용된 디자인을 기반으로 합니다:

- **스피너 색상**: `border-pink-400` (PortfolioTab과 동일)
- **스피너 애니메이션**: `animate-spin`
- **일관된 spacing**: shadcn/ui Button과 동일한 간격
- **접근성**: 로딩 중 버튼 비활성화로 중복 클릭 방지

## 데모

`/loading-button-demo` 페이지에서 모든 variant와 size를 테스트할 수 있습니다.

## 브라우저 지원

shadcn/ui Button 컴포넌트와 동일한 브라우저를 지원합니다.
