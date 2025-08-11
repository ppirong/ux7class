import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center space-y-8">
        <SignedOut>
          <div className="space-y-6">
            <h1 className="text-4xl font-bold">아이따셔 에 오신 것을 환영합니다</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              실시간 날씨 정보를 확인하고 즐겨찾는 지역을 저장해보세요. 
              로그인하시면 개인화된 날씨 업데이트를 받으실 수 있습니다.
            </p>
            <div className="bg-card border rounded-lg p-6 max-w-md mx-auto">
              <p className="text-sm text-muted-foreground text-center mb-4">
                날씨 대시보드에 접근하고 즐겨찾는 지역을 저장하려면 로그인해 주세요.
              </p>
              <p className="text-xs text-muted-foreground text-center">
                💡 오른쪽 상단의 로그인 또는 회원가입 버튼을 클릭하세요
              </p>
            </div>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="space-y-6">
            <h1 className="text-4xl font-bold">날씨 대시보드</h1>
            <p className="text-lg text-muted-foreground">
              다시 오신 것을 환영합니다! 개인화된 날씨 정보를 확인해보세요.
            </p>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              <div className="bg-card border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">현재 위치</h3>
                <p className="text-2xl font-bold">22°C</p>
                <p className="text-sm text-muted-foreground">부분적으로 흐림</p>
              </div>
              
              <div className="bg-card border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">뉴욕</h3>
                <p className="text-2xl font-bold">18°C</p>
                <p className="text-sm text-muted-foreground">비</p>
              </div>
              
              <div className="bg-card border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">런던</h3>
                <p className="text-2xl font-bold">15°C</p>
                <p className="text-sm text-muted-foreground">흐림</p>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6 max-w-2xl mx-auto">
              <h3 className="text-lg font-semibold mb-4">새 지역 추가</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="도시 이름을 입력하세요..."
                  className="flex-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                />
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">
                  추가
                </button>
              </div>
            </div>
          </div>
        </SignedIn>
      </div>
    </div>
  );
}
