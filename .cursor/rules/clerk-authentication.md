# Clerk Authentication with shadcn/ui Integration

## 🔐 CRITICAL AUTHENTICATION RULE
**모든 Clerk 인증 UI는 shadcn/ui 컴포넌트와 함께 사용해야 합니다.**

### ABSOLUTE REQUIREMENTS (절대 요구사항)
- ✅ **ONLY shadcn/ui buttons**: Clerk 기본 버튼 대신 shadcn/ui Button 사용
- ✅ **Modal authentication**: 모든 인증 UI는 shadcn/ui Dialog로 모달 방식
- ✅ **Consistent theming**: Clerk 컴포넌트도 shadcn/ui 테마와 일치
- ✅ **Wrapper components**: Clerk 컴포넌트를 shadcn/ui로 래핑

### ABSOLUTE PROHIBITIONS (절대 금지사항)
- ❌ **NO Clerk default buttons**: Clerk의 기본 버튼 스타일 사용 금지
- ❌ **NO redirect authentication**: 페이지 리다이렉트 방식 인증 금지
- ❌ **NO inconsistent styling**: shadcn/ui와 다른 스타일 사용 금지
- ❌ **NO custom auth UI**: 커스텀 인증 UI 생성 금지

## Required Component Installation
```bash
# 필수 shadcn/ui 컴포넌트들 설치
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add card
npx shadcn@latest add avatar
npx shadcn@latest add dropdown-menu
npx shadcn@latest add separator
```

## Authentication Button Patterns

### 1. Sign In Button (로그인 버튼)
```typescript
import { Button } from "@/components/ui/button"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription,
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { SignIn } from "@clerk/nextjs"

function SignInButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          로그인
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>로그인</DialogTitle>
          <DialogDescription>
            계정에 로그인하여 서비스를 이용해보세요.
          </DialogDescription>
        </DialogHeader>
        <SignIn 
          appearance={{
            elements: {
              formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
              formFieldInput: "border-input",
              footerActionLink: "text-primary hover:text-primary/90",
            }
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
```

### 2. Sign Up Button (회원가입 버튼)
```typescript
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { SignUp } from "@clerk/nextjs"

function SignUpButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          회원가입
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>회원가입</DialogTitle>
        </DialogHeader>
        <SignUp 
          appearance={{
            elements: {
              formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
              formFieldInput: "border-input bg-background",
              card: "bg-background border-border",
            }
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
```

### 3. User Profile Button (사용자 프로필 버튼)
```typescript
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { UserProfile, useUser, useClerk } from "@clerk/nextjs"

function UserProfileButton() {
  const { user } = useUser()
  const { signOut } = useClerk()

  if (!user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.imageUrl} alt={user.fullName || ""} />
            <AvatarFallback>
              {user.firstName?.charAt(0)}
              {user.lastName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex flex-col space-y-1 p-2">
          <p className="text-sm font-medium leading-none">
            {user.fullName}
          </p>
          <p className="text-xs leading-none text-muted-foreground">
            {user.primaryEmailAddress?.emailAddress}
          </p>
        </div>
        <DropdownMenuSeparator />
        <Dialog>
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              프로필 설정
            </DropdownMenuItem>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <UserProfile 
              appearance={{
                elements: {
                  formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                  formFieldInput: "border-input bg-background",
                  card: "bg-background border-border",
                }
              }}
            />
          </DialogContent>
        </Dialog>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

## Complete Authentication Component
```typescript
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { SignIn, SignUp, useUser } from "@clerk/nextjs"
import { UserProfileButton } from "./UserProfileButton"

function AuthenticationButtons() {
  const { isSignedIn, isLoaded } = useUser()

  // 로딩 중일 때는 스켈레톤 표시
  if (!isLoaded) {
    return (
      <div className="flex gap-2">
        <div className="h-9 w-16 bg-muted animate-pulse rounded-md" />
        <div className="h-9 w-20 bg-muted animate-pulse rounded-md" />
      </div>
    )
  }

  // 로그인된 사용자
  if (isSignedIn) {
    return <UserProfileButton />
  }

  // 로그인되지 않은 사용자
  return (
    <div className="flex gap-2">
      {/* 로그인 버튼 */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            로그인
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>로그인</DialogTitle>
          </DialogHeader>
          <SignIn 
            appearance={{
              elements: {
                formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                formFieldInput: "border-input bg-background",
                card: "bg-background border-border",
                headerTitle: "text-foreground",
                headerSubtitle: "text-muted-foreground",
                socialButtonsBlockButton: "border-input hover:bg-accent",
                footerActionLink: "text-primary hover:text-primary/90",
              }
            }}
          />
        </DialogContent>
      </Dialog>

      {/* 회원가입 버튼 */}
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm">
            회원가입
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>회원가입</DialogTitle>
          </DialogHeader>
          <SignUp 
            appearance={{
              elements: {
                formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                formFieldInput: "border-input bg-background",
                card: "bg-background border-border",
                headerTitle: "text-foreground",
                headerSubtitle: "text-muted-foreground",
                socialButtonsBlockButton: "border-input hover:bg-accent",
                footerActionLink: "text-primary hover:text-primary/90",
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AuthenticationButtons
```

## Clerk Appearance Configuration

### shadcn/ui Theme Integration
```typescript
// Clerk 컴포넌트에 적용할 공통 appearance 설정
export const clerkAppearance = {
  elements: {
    // 기본 카드 스타일
    card: "bg-background border-border shadow-sm",
    
    // 헤더 스타일
    headerTitle: "text-foreground text-xl font-semibold",
    headerSubtitle: "text-muted-foreground text-sm",
    
    // 폼 요소들
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 font-medium",
    formFieldInput: "border-input bg-background text-foreground placeholder:text-muted-foreground",
    formFieldLabel: "text-foreground text-sm font-medium",
    
    // 소셜 버튼
    socialButtonsBlockButton: "border-input hover:bg-accent hover:text-accent-foreground",
    socialButtonsBlockButtonText: "text-foreground",
    
    // 링크 스타일
    footerActionLink: "text-primary hover:text-primary/90",
    
    // 구분선
    dividerLine: "bg-border",
    dividerText: "text-muted-foreground text-xs",
    
    // 에러 메시지
    formFieldErrorText: "text-destructive text-xs",
    
    // 로딩 상태
    spinner: "text-primary",
  },
  layout: {
    shimmer: true,
  },
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorBackground: "hsl(var(--background))",
    colorText: "hsl(var(--foreground))",
    colorTextSecondary: "hsl(var(--muted-foreground))",
    colorDanger: "hsl(var(--destructive))",
    colorSuccess: "hsl(var(--primary))",
    borderRadius: "0.5rem",
  }
}

// 사용 예시
<SignIn appearance={clerkAppearance} />
<SignUp appearance={clerkAppearance} />
<UserProfile appearance={clerkAppearance} />
```

## Layout Integration Examples

### Navigation Bar with Auth
```typescript
import { AuthenticationButtons } from "@/components/AuthenticationButtons"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

function NavigationBar() {
  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4 py-3">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">앱 이름</h1>
            <div className="hidden md:flex items-center gap-4">
              <Button variant="ghost">홈</Button>
              <Button variant="ghost">포트폴리오</Button>
              <Button variant="ghost">업체찾기</Button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <AuthenticationButtons />
          </div>
        </nav>
      </div>
    </header>
  )
}
```

### Protected Route Component
```typescript
import { useUser } from "@clerk/nextjs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { SignIn } from "@clerk/nextjs"

function ProtectedComponent({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useUser()

  if (!isLoaded) {
    return <div className="animate-pulse">로딩 중...</div>
  }

  if (!isSignedIn) {
    return (
      <div className="text-center space-y-4 p-8">
        <h2 className="text-lg font-semibold">로그인이 필요합니다</h2>
        <p className="text-muted-foreground">
          이 기능을 사용하려면 먼저 로그인해주세요.
        </p>
        <Dialog>
          <DialogTrigger asChild>
            <Button>로그인하기</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>로그인</DialogTitle>
            </DialogHeader>
            <SignIn appearance={clerkAppearance} />
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return <>{children}</>
}
```

## Best Practices

### 1. Consistent Button Sizing
```typescript
// 모든 인증 버튼의 크기를 일관되게 유지
<Button size="sm">로그인</Button>
<Button size="sm">회원가입</Button>
```

### 2. Responsive Design
```typescript
// 모바일에서는 풀스크린 다이얼로그 사용
<DialogContent className="sm:max-w-md w-full h-full sm:h-auto">
```

### 3. Loading States
```typescript
// 로딩 상태 처리
if (!isLoaded) {
  return <Button disabled size="sm">로딩 중...</Button>
}
```

### 4. Error Handling
```typescript
// 인증 에러는 toast로 표시
import { toast } from "sonner"

const handleAuthError = (error: any) => {
  toast.error("인증 중 오류가 발생했습니다.", {
    description: error.message || "다시 시도해주세요.",
  })
}
```

## Quality Assurance Checklist
- [ ] 모든 인증 버튼이 shadcn/ui Button을 사용하는가?
- [ ] 모든 인증 UI가 shadcn/ui Dialog로 모달 방식인가?
- [ ] Clerk appearance가 shadcn/ui 테마와 일치하는가?
- [ ] 로딩 상태가 적절히 처리되었는가?
- [ ] 에러 처리가 toast로 구현되었는가?
- [ ] 반응형 디자인이 적용되었는가?

**이 규칙들을 위반하는 어떤 인증 관련 코드도 허용되지 않습니다.**
