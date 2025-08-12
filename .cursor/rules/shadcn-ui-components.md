# shadcn/ui Component Usage Guidelines

## 🚨 CRITICAL RULE: NO CUSTOM UI COMPONENTS
**이 프로젝트에서는 ONLY shadcn/ui 컴포넌트만을 사용해야 합니다.**

### ABSOLUTE PROHIBITIONS (절대 금지사항)
- ❌ **NO custom UI components**: 절대로 커스텀 UI 컴포넌트를 만들지 않습니다
- ❌ **NO raw HTML elements**: 기본 HTML 요소 (button, input, div 등)를 직접 사용하지 않습니다
- ❌ **NO manual styling**: 수동으로 스타일링한 UI 요소를 만들지 않습니다
- ❌ **NO third-party UI libraries**: 다른 UI 라이브러리를 추가로 사용하지 않습니다

### MANDATORY REQUIREMENTS (필수 요구사항)
- ✅ **ONLY shadcn/ui components**: 모든 UI 요소는 반드시 shadcn/ui 컴포넌트를 사용
- ✅ **Check components.json**: 새로운 컴포넌트 사용 전 설치 여부 확인
- ✅ **Install before use**: 없는 컴포넌트는 먼저 설치 후 사용
- ✅ **Follow shadcn/ui patterns**: shadcn/ui의 패턴과 가이드라인을 준수

## Component Installation Workflow
```bash
# 1. 컴포넌트 존재 여부 확인
ls src/components/ui/

# 2. 없는 경우 설치
npx shadcn@latest add [component-name]

# 3. 설치 후 import하여 사용
```

## Essential Components to Use
### Interactive Elements
- **Button**: 모든 버튼 요소
- **Input**: 모든 입력 필드
- **Textarea**: 텍스트 영역
- **Select**: 드롭다운 선택
- **Checkbox**: 체크박스
- **Switch**: 토글 스위치

### Layout & Structure
- **Card**: 콘텐츠 컨테이너
- **Dialog**: 모달과 팝업
- **Tabs**: 탭 네비게이션
- **Sheet**: 사이드 패널
- **Separator**: 구분선

### Feedback & Status
- **Badge**: 상태 표시
- **Alert**: 알림 메시지
- **Sonner**: 토스트 알림 (alert() 대신)
- **Progress**: 진행률 표시
- **Skeleton**: 로딩 상태

### Form Components
- **Form**: 폼 처리 및 검증
- **Label**: 폼 라벨
- **ScrollArea**: 스크롤 영역

## Import Pattern (강제)
```typescript
// ✅ 올바른 방법 - shadcn/ui 컴포넌트만 사용
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

// ❌ 잘못된 방법 - 기본 HTML 요소 사용 금지
// <button>, <input>, <div> 등을 직접 사용하지 않음
```

## Clerk Integration Rules
### Authentication Buttons
```typescript
// ✅ shadcn/ui Button과 Dialog를 사용한 Clerk 인증
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { SignIn, SignUp } from "@clerk/nextjs"

// 로그인 버튼
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">로그인</Button>
  </DialogTrigger>
  <DialogContent>
    <SignIn />
  </DialogContent>
</Dialog>

// 회원가입 버튼
<Dialog>
  <DialogTrigger asChild>
    <Button>회원가입</Button>
  </DialogTrigger>
  <DialogContent>
    <SignUp />
  </DialogContent>
</Dialog>
```

### Clerk Component Wrapping
- **ALWAYS wrap Clerk components**: Clerk의 기본 버튼을 사용하지 말고 shadcn/ui 컴포넌트로 래핑
- **Use Dialog for modals**: 모든 인증 UI는 shadcn/ui Dialog를 사용
- **Consistent styling**: Clerk 컴포넌트의 스타일링도 shadcn/ui 테마에 맞춤

## Component Installation Commands
```bash
# UI Components
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add tabs
npx shadcn@latest add badge
npx shadcn@latest add alert
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add checkbox
npx shadcn@latest add label
npx shadcn@latest add separator
npx shadcn@latest add sheet
npx shadcn@latest add sonner
npx shadcn@latest add progress
npx shadcn@latest add skeleton
npx shadcn@latest add scroll-area
```

## Styling Rules
- **Use variant props**: shadcn/ui의 variant 시스템 활용
- **Tailwind for layout**: 레이아웃과 간격은 Tailwind CSS 사용
- **cn() for conditionals**: 조건부 스타일링은 cn() 유틸리티 사용
- **CSS variables**: 테마 변경은 globals.css의 CSS 변수 수정

## Example: Correct Component Usage
```typescript
// ✅ 완전히 올바른 예시
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { toast } from "sonner"

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>사용자 정보</CardTitle>
      </CardHeader>
      <CardContent>
        <Form>
          <FormField>
            <FormLabel>이름</FormLabel>
            <FormControl>
              <Input placeholder="이름을 입력하세요" />
            </FormControl>
          </FormField>
          <Button 
            onClick={() => toast.success("저장되었습니다!")}
            className="w-full"
          >
            저장
          </Button>
        </Form>
      </CardContent>
    </Card>
  )
}
```

## Quality Assurance Checklist
Before any UI implementation, verify:
- [ ] 모든 UI 요소가 shadcn/ui 컴포넌트인가?
- [ ] 커스텀 UI 컴포넌트가 없는가?
- [ ] 기본 HTML 요소를 직접 사용하지 않았는가?
- [ ] Clerk 버튼이 shadcn/ui Button으로 래핑되었는가?
- [ ] 모달이 shadcn/ui Dialog를 사용하는가?
- [ ] alert() 대신 sonner toast를 사용하는가?

**이 규칙들을 위반하는 어떤 코드도 허용되지 않습니다.**
