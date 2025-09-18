'use client';

import { ChevronRight, Home, User, Building2, Settings, Plus, Search } from "lucide-react";
import { LoadingButton } from "@/components/LoadingButton";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import navigationHistory from "@/lib/navigationHistory";

import { BreadcrumbItem } from '@/lib/breadcrumb-items';

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

// 아이콘 매핑
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  User,
  Building2,
  Settings,
  Plus,
  Search,
};

export default function Breadcrumb({ items, className }: BreadcrumbProps) {
  const router = useRouter();
  const navigationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 스마트 네비게이션 완료 감지 함수
  const waitForNavigationComplete = (targetPath: string): Promise<void> => {
    return new Promise((resolve) => {
      // 최소 로딩 시간 (UX 개선용)
      const MIN_LOADING_TIME = 300;
      
      // 최대 대기 시간 (타임아웃 방지)
      const MAX_WAIT_TIME = 3000;
      
      const startTime = Date.now();
      let isResolved = false;

      // 타임아웃 설정
      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          resolve();
        }
      }, MAX_WAIT_TIME);

      // 네비게이션 시작
      router.push(targetPath);
      
      // 페이지 변경 감지
      const checkPageChange = () => {
        // 현재 경로가 목표 경로와 일치하는지 확인
        if (window.location.pathname === new URL(targetPath, window.location.origin).pathname) {
          const elapsed = Date.now() - startTime;
          
          // 최소 로딩 시간을 보장하면서 완료
          if (elapsed >= MIN_LOADING_TIME) {
            if (!isResolved) {
              isResolved = true;
              clearTimeout(timeout);
              resolve();
            }
          } else {
            // 최소 시간이 경과하지 않았으면 나머지 시간만큼 더 대기
            setTimeout(() => {
              if (!isResolved) {
                isResolved = true;
                clearTimeout(timeout);
                resolve();
              }
            }, MIN_LOADING_TIME - elapsed);
          }
        } else {
          // 아직 페이지 변경이 완료되지 않았으면 계속 확인
          requestAnimationFrame(checkPageChange);
        }
      };

      // 다음 프레임에서 체크 시작
      requestAnimationFrame(checkPageChange);
    });
  };

  // 컴포넌트 언마운트 시 타임아웃 정리
  useEffect(() => {
    return () => {
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }
    };
  }, []);

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav 
      className={cn(
        "flex items-center space-x-1 text-sm text-muted-foreground py-2",
        className
      )}
      aria-label="브레드크럼 네비게이션"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isClickable = item.isClickable !== false && !isLast;
        const IconComponent = item.icon ? iconMap[item.icon] : null;

        return (
          <div key={`${item.pageName}-${index}`} className="flex items-center space-x-1">
            {/* 브레드크럼 아이템 */}
            <LoadingButton
              variant="ghost"
              size="sm"
              className={cn(
                "h-auto p-1 hover:bg-accent/50 transition-colors",
                isClickable 
                  ? "text-muted-foreground hover:text-foreground cursor-pointer" 
                  : "text-foreground cursor-default",
                !isClickable && "hover:bg-transparent"
              )}
              onClick={async () => {
                if (!isClickable) return;
                
                // 브레드크럼에서 이전 단계로 돌아갈 때 히스토리 정리
                navigationHistory.cleanupHistoryForBreadcrumbNavigation(item.pageName);

                // 이전 단계로 이동
                let targetPath = item.path;
                
                // 쿼리 파라미터가 있으면 추가
                if (item.queryParams && Object.keys(item.queryParams).length > 0) {
                  const searchParams = new URLSearchParams();
                  Object.entries(item.queryParams).forEach(([key, value]) => {
                    if (value) searchParams.set(key, value);
                  });
                  const query = searchParams.toString();
                  if (query) {
                    targetPath += (targetPath.includes('?') ? '&' : '?') + query;
                  }
                }

                // 스마트 네비게이션: 실제 페이지 로드 완료를 기다림
                await waitForNavigationComplete(targetPath);
              }}
              disabled={!isClickable}
              useGlobalLoading={true}
              loadingText="페이지 로드 중..."
              navigationTarget={item.pageName}
            >
              <div className="flex items-center space-x-1.5">
                {IconComponent && (
                  <IconComponent className={cn(
                    "w-4 h-4",
                    isLast ? "text-primary" : "text-muted-foreground"
                  )} />
                )}
                <span className={cn(
                  "font-medium",
                  isLast ? "text-foreground" : "text-muted-foreground"
                )}>
                  {item.displayName}
                </span>
              </div>
            </LoadingButton>

            {/* 구분자 */}
            {!isLast && (
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            )}
          </div>
        );
      })}
    </nav>
  );
}


