# Toast Notification Guidelines using shadcn/ui Sonner

## 🚨 CRITICAL ALERT POLICY
**이 프로젝트에서는 절대로 `alert()`, `confirm()`, `prompt()`를 사용하지 않습니다.**

### ABSOLUTE PROHIBITIONS (절대 금지사항)
- ❌ **NO alert()**: 절대로 `alert()` 사용 금지
- ❌ **NO confirm()**: `confirm()` 대신 shadcn/ui Dialog 사용
- ❌ **NO prompt()**: `prompt()` 대신 shadcn/ui Form + Dialog 사용
- ❌ **NO browser popups**: 브라우저의 기본 팝업 사용 금지

### MANDATORY REQUIREMENTS (필수 요구사항)
- ✅ **ONLY shadcn/ui Sonner**: 모든 알림은 sonner 토스트 사용
- ✅ **Dialog for confirmations**: 확인 다이얼로그는 shadcn/ui Dialog 사용
- ✅ **Form for inputs**: 사용자 입력은 shadcn/ui Form 컴포넌트 사용
- ✅ **Consistent UX**: 모든 피드백이 일관된 사용자 경험 제공

## Sonner Toast Usage

### Installation & Setup
```bash
# Sonner 컴포넌트 설치
npx shadcn@latest add sonner
```

### Layout Setup (필수)
```typescript
// src/app/layout.tsx에 반드시 Toaster 추가
import { Toaster } from "@/components/ui/sonner"

export default function RootLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  return (
    <html lang="ko">
      <body>
        {children}
        <Toaster 
          position="bottom-right"
          expand={true}
          richColors={true}
          closeButton={true}
        />
      </body>
    </html>
  )
}
```

### Basic Toast Usage
```typescript
import { toast } from "sonner"

// 성공 메시지
toast.success("작업이 완료되었습니다!", {
  description: "변경사항이 성공적으로 저장되었습니다.",
  duration: 3000,
})

// 에러 메시지
toast.error("오류가 발생했습니다.", {
  description: "다시 시도해주세요.",
  duration: 4000,
})

// 경고 메시지
toast.warning("주의가 필요합니다.", {
  description: "확인 후 진행해주세요.",
  duration: 4000,
})

// 일반 정보 메시지
toast("알림", {
  description: "새로운 메시지가 도착했습니다.",
  duration: 3000,
})

// 로딩 메시지
toast.loading("처리 중입니다...", {
  description: "잠시만 기다려주세요.",
})
```

### Advanced Toast Patterns
```typescript
// 프로미스와 함께 사용
toast.promise(
  fetch('/api/save'),
  {
    loading: '저장 중...',
    success: '성공적으로 저장되었습니다!',
    error: '저장에 실패했습니다.',
  }
)

// 액션 버튼이 있는 토스트
toast("파일이 업로드되었습니다.", {
  description: "프로필 사진이 변경되었습니다.",
  action: {
    label: "실행 취소",
    onClick: () => handleUndo(),
  },
})

// 커스텀 토스트 ID로 관리
const toastId = toast.loading("업로드 중...")
// 나중에 업데이트
toast.success("업로드 완료!", { id: toastId })
```

## Replacing Browser Dialogs

### 1. alert() → toast()
```typescript
// ❌ 잘못된 방법
alert("저장되었습니다!")

// ✅ 올바른 방법
toast.success("저장되었습니다!", {
  description: "변경사항이 적용되었습니다.",
  duration: 3000,
})
```

### 2. confirm() → Dialog
```typescript
import { Button } from "@/components/ui/button"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"

// ❌ 잘못된 방법
const result = confirm("정말 삭제하시겠습니까?")
if (result) handleDelete()

// ✅ 올바른 방법
function DeleteConfirmDialog() {
  const [open, setOpen] = useState(false)

  const handleConfirm = () => {
    handleDelete()
    setOpen(false)
    toast.success("삭제되었습니다.")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">삭제</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>삭제 확인</DialogTitle>
          <DialogDescription>
            정말로 이 항목을 삭제하시겠습니까? 
            이 작업은 되돌릴 수 없습니다.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            취소
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            삭제
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

### 3. prompt() → Form Dialog
```typescript
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"

// ❌ 잘못된 방법
const name = prompt("이름을 입력하세요:")
if (name) handleSubmit(name)

// ✅ 올바른 방법
function NameInputDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")

  const handleSubmit = () => {
    if (name.trim()) {
      handleNameSubmit(name)
      setOpen(false)
      setName("")
      toast.success("이름이 설정되었습니다.")
    } else {
      toast.error("이름을 입력해주세요.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>이름 설정</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>이름 입력</DialogTitle>
        </DialogHeader>
        <Form>
          <FormField name="name">
            <FormItem>
              <FormLabel>이름</FormLabel>
              <FormControl>
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="이름을 입력하세요"
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                />
              </FormControl>
            </FormItem>
          </FormField>
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSubmit}>
              확인
            </Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
```

## Scenario-Based Guidelines

### Authentication & Authorization
```typescript
// 로그인 필요
toast.error("로그인이 필요합니다.", {
  description: "먼저 로그인을 해주세요.",
  action: {
    label: "로그인",
    onClick: () => openSignInDialog(),
  },
})

// 권한 부족
toast.warning("접근 권한이 없습니다.", {
  description: "관리자에게 문의해주세요.",
  duration: 4000,
})
```

### Form Validation
```typescript
// 유효성 검사 실패
toast.error("입력 정보를 확인해주세요.", {
  description: "필수 항목을 모두 입력해주세요.",
  duration: 4000,
})

// 중복 데이터
toast.warning("이미 존재하는 데이터입니다.", {
  description: "다른 값을 입력해주세요.",
  duration: 3000,
})
```

### File Operations
```typescript
// 파일 업로드 성공
toast.success("파일 업로드 완료!", {
  description: `${fileCount}개 파일이 성공적으로 업로드되었습니다.`,
  duration: 3000,
})

// 파일 크기 초과
toast.error("파일 크기가 너무 큽니다.", {
  description: "10MB 이하의 파일만 업로드 가능합니다.",
  duration: 4000,
})
```

### Network Operations
```typescript
// 네트워크 오류
toast.error("네트워크 오류가 발생했습니다.", {
  description: "인터넷 연결을 확인하고 다시 시도해주세요.",
  duration: 5000,
})

// 서버 오류
toast.error("서버 오류가 발생했습니다.", {
  description: "잠시 후 다시 시도해주세요.",
  duration: 4000,
})
```

## Toast Configuration Best Practices

### Duration Guidelines
- **Success messages**: 3초 (짧고 긍정적)
- **Error messages**: 4-5초 (읽을 시간 충분히)
- **Warning messages**: 4초 (주의 깊게 읽도록)
- **Info messages**: 3초 (일반적인 정보)
- **Loading messages**: 무제한 (프로그래밍으로 닫기)

### Message Writing Guidelines
```typescript
// ✅ 좋은 메시지
toast.success("포트폴리오가 저장되었습니다!", {
  description: "변경사항이 성공적으로 반영되었습니다.",
})

// ❌ 나쁜 메시지
toast("Success") // 너무 간단함
toast.error("Error occurred") // 구체적이지 않음
```

### Position & Styling
```typescript
// layout.tsx에서 전역 설정
<Toaster 
  position="bottom-right"  // 오른쪽 하단 (한국 사용자 선호)
  expand={true}           // 호버 시 확장
  richColors={true}       // 풍부한 색상 사용
  closeButton={true}      // 닫기 버튼 표시
  toastOptions={{
    style: {
      background: 'hsl(var(--background))',
      color: 'hsl(var(--foreground))',
      border: '1px solid hsl(var(--border))',
    },
  }}
/>
```

## Quality Assurance Checklist
Before implementing any user feedback:
- [ ] alert(), confirm(), prompt() 사용하지 않았는가?
- [ ] 모든 알림이 sonner toast를 사용하는가?
- [ ] 확인 다이얼로그가 shadcn/ui Dialog를 사용하는가?
- [ ] 메시지가 명확하고 도움이 되는가?
- [ ] 적절한 duration이 설정되었는가?
- [ ] 액션이 필요한 경우 버튼이 포함되었는가?

**이 규칙들을 위반하는 어떤 사용자 피드백 코드도 허용되지 않습니다.**
