# Tailwind CSS & shadcn/ui Integration Guidelines

## 🎯 Integration Philosophy
**shadcn/ui 컴포넌트와 Tailwind CSS의 완벽한 통합을 통한 일관된 UI 시스템 구축**

## Current Setup Status
- ✅ Tailwind CSS v4 installed
- ✅ PostCSS configuration in place via [postcss.config.mjs](mdc:postcss.config.mjs)
- ✅ shadcn/ui initialized with components.json

## Core Integration Principles

### 1. Component-First Approach
```typescript
// ✅ 올바른 접근: shadcn/ui 컴포넌트 + Tailwind 레이아웃
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

<Card className="p-6 space-y-4">
  <Button className="w-full justify-center">
    클릭하세요
  </Button>
</Card>

// ❌ 잘못된 접근: 커스텀 스타일링
<div className="bg-white border rounded-lg p-4 shadow-md">
  <button className="bg-blue-500 text-white px-4 py-2 rounded">
    커스텀 버튼
  </button>
</div>
```

### 2. CSS Variables System
shadcn/ui는 CSS 변수를 통한 테마 시스템을 사용합니다.

```css
/* globals.css에서 정의된 CSS 변수들 */
:root {
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  /* ... 더 많은 변수들 */
}

/* 다크 모드 변수들 */
.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  /* ... */
}
```

### 3. Class Merging with cn() Utility
```typescript
import { cn } from "@/lib/utils"

// 조건부 스타일링
<Button 
  className={cn(
    "w-full", // 기본 스타일
    isLoading && "opacity-50 cursor-not-allowed", // 조건부 스타일
    variant === "destructive" && "bg-red-500" // 변형 스타일
  )}
>
  버튼
</Button>
```

## Styling Hierarchy (우선순위)

### 1. shadcn/ui Variants (최우선)
```typescript
// shadcn/ui의 내장 variant 시스템 사용
<Button variant="destructive" size="lg">
  삭제하기
</Button>

<Badge variant="outline">
  상태
</Badge>
```

### 2. Tailwind Layout Classes (레이아웃)
```typescript
// 레이아웃, 간격, 위치 지정에만 Tailwind 사용
<div className="flex flex-col gap-4 p-6 max-w-md mx-auto">
  <Card className="w-full">
    <CardContent className="p-4">
      <Button className="w-full justify-center">
        버튼
      </Button>
    </CardContent>
  </Card>
</div>
```

### 3. Custom CSS (최후의 수단)
```typescript
// 정말 필요한 경우에만 커스텀 CSS 변수 사용
<Button 
  className="w-full"
  style={{ 
    '--custom-shadow': '0 4px 12px rgba(0,0,0,0.1)' 
  } as React.CSSProperties}
>
  특별한 버튼
</Button>
```

## Allowed Tailwind Usage Patterns

### ✅ Layout & Spacing
```typescript
// 레이아웃 구성
className="flex flex-col items-center justify-between"
className="grid grid-cols-2 gap-4"
className="space-y-4 p-6"

// 반응형 레이아웃
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
className="hidden md:block"
```

### ✅ Size & Positioning
```typescript
// 크기 지정
className="w-full h-screen max-w-md"
className="min-h-[200px] max-h-[400px]"

// 위치 지정
className="absolute top-4 right-4"
className="sticky top-0 z-10"
```

### ✅ Animation & Transitions
```typescript
// 애니메이션 (shadcn/ui와 호환되는 것만)
className="transition-all duration-200 hover:scale-105"
className="animate-fadeIn"
```

### ❌ Color & Appearance (금지)
```typescript
// ❌ 색상은 shadcn/ui variant로만
className="bg-red-500 text-white" // 사용 금지

// ✅ 대신 shadcn/ui variant 사용
<Button variant="destructive">삭제</Button>
<Alert variant="destructive">에러 메시지</Alert>
```

## Component Composition Patterns

### Form Layout Example
```typescript
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"

function UserForm() {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>사용자 정보</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form>
          <div className="space-y-4">
            <FormField name="name">
              <FormItem>
                <FormLabel>이름</FormLabel>
                <FormControl>
                  <Input placeholder="이름을 입력하세요" />
                </FormControl>
              </FormItem>
            </FormField>
            
            <FormField name="email">
              <FormItem>
                <FormLabel>이메일</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="이메일을 입력하세요" />
                </FormControl>
              </FormItem>
            </FormField>
            
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1">
                취소
              </Button>
              <Button className="flex-1">
                저장
              </Button>
            </div>
          </div>
        </Form>
      </CardContent>
    </Card>
  )
}
```

## Responsive Design with shadcn/ui
```typescript
// 반응형 레이아웃과 shadcn/ui 조합
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
  {items.map(item => (
    <Card key={item.id} className="w-full">
      <CardHeader>
        <CardTitle className="text-sm md:text-base">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-muted-foreground text-xs md:text-sm">
          {item.description}
        </p>
        <Button 
          size="sm" 
          className="w-full md:w-auto"
        >
          더 보기
        </Button>
      </CardContent>
    </Card>
  ))}
</div>
```

## Theme Customization
### globals.css에서 CSS 변수 수정
```css
/* 프로젝트 특화 테마 색상 */
:root {
  --primary: 210 100% 50%; /* 커스텀 프라이머리 색상 */
  --primary-foreground: 0 0% 100%;
  
  --secondary: 210 20% 95%;
  --secondary-foreground: 210 100% 20%;
  
  /* 커스텀 색상 추가 */
  --brand: 280 100% 70%;
  --brand-foreground: 0 0% 100%;
}
```

### 커스텀 variant 추가 (필요한 경우에만)
```typescript
// Button에 브랜드 variant 추가 (shadcn/ui 패턴 준수)
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        // 기존 variants...
        brand: "bg-brand text-brand-foreground hover:bg-brand/90",
      },
    },
  }
)
```

## Development Workflow
1. **Design First**: shadcn/ui 컴포넌트로 기본 구조 생성
2. **Layout Second**: Tailwind로 레이아웃과 간격 조정
3. **Theme Last**: CSS 변수로 색상과 테마 커스터마이징

## Quality Checklist
- [ ] 모든 UI 요소가 shadcn/ui 컴포넌트인가?
- [ ] Tailwind는 레이아웃과 간격에만 사용했는가?
- [ ] 색상은 CSS 변수나 shadcn/ui variant를 사용했는가?
- [ ] cn() 유틸리티로 조건부 스타일링을 했는가?
- [ ] 반응형 디자인이 적절히 적용되었는가?
