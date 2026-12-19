'use client';

import { useEffect, useState } from 'react';
import { SignInButton, SignUpButton, Show, UserButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Building, Settings, List, LayoutDashboard } from "lucide-react";
import ClientOnly from "./ClientOnly";
import { useLoading } from "@/context/LoadingContext";
import { ContractorProfileSkeleton } from "./ContractorProfileSkeleton";

interface UserTypeInfo {
  isContractor: boolean;
  isAdmin: boolean;
  isLoading: boolean;
}

function useUserType(): UserTypeInfo {
  const { user, isLoaded } = useUser();
  const [userType, setUserType] = useState<UserTypeInfo>({
    isContractor: false,
    isAdmin: false,
    isLoading: true
  });

  useEffect(() => {
    if (!isLoaded) {
      setUserType({ isContractor: false, isAdmin: false, isLoading: true });
      return;
    }

    if (!user?.id) {
      setUserType({ isContractor: false, isAdmin: false, isLoading: false });
      return;
    }

    // API를 통해 사용자 타입 확인
    const checkUserType = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5초 타임아웃

        const response = await fetch('/api/user/type', {
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          const data: { isContractor?: boolean; isAdmin?: boolean } = await response.json();
          setUserType({
            isContractor: Boolean(data.isContractor),
            isAdmin: Boolean(data.isAdmin),
            isLoading: false
          });
        } else {
          console.warn('사용자 타입 확인 API 응답 오류:', response.status);
          setUserType({ isContractor: false, isAdmin: false, isLoading: false });
        }
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.warn('사용자 타입 확인 API 타임아웃');
        } else {
          console.error('사용자 타입 확인 실패:', error);
        }
        setUserType({ isContractor: false, isAdmin: false, isLoading: false });
      }
    };

    checkUserType();
  }, [user?.id, isLoaded]);

  return userType;
}

export default function AuthButtons() {
  const { isContractor, isAdmin, isLoading } = useUserType();
  const { setLoading } = useLoading();
  const [showContractorSkeleton, setShowContractorSkeleton] = useState(false);

  const handleContractorProfileEdit = () => {
    // 스켈레톤 UI 표시
    setShowContractorSkeleton(true);
    setLoading(true, '/contractor-register?mode=edit');
    
    // 페이지 이동 전 잠시 대기하여 스켈레톤 UI를 보여줌
    setTimeout(() => {
      window.location.href = '/contractor-register?mode=edit';
    }, 300);
  };

  return (
    <>
      {showContractorSkeleton && <ContractorProfileSkeleton />}

      <ClientOnly fallback={
        <div className="flex items-center space-x-2">
          <div className="h-8 px-3 bg-muted rounded-md animate-pulse flex items-center justify-center">
            <div className="w-12 h-4 bg-muted-foreground/20 rounded" />
          </div>
          <div className="h-8 px-3 bg-muted rounded-md animate-pulse flex items-center justify-center">
            <div className="w-16 h-4 bg-muted-foreground/20 rounded" />
          </div>
        </div>
      }>
        <div className="flex items-center space-x-2">
          <Show when="signed-out">
            <SignInButton 
              mode="modal"
              forceRedirectUrl="/"
              signUpForceRedirectUrl="/"
            >
              <Button variant="outline" size="sm">
                로그인
              </Button>
            </SignInButton>
            <SignUpButton 
              mode="modal"
              forceRedirectUrl="/"
              signInForceRedirectUrl="/"
            >
              <Button size="sm">
                회원가입
              </Button>
            </SignUpButton>
            <SignUpButton 
              mode="modal"
              forceRedirectUrl="/contractor-register"
              signInForceRedirectUrl="/contractor-register"
            >
              <Button variant="secondary" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Building className="w-4 h-4 mr-1" />
                시공업체가입
              </Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            {isLoading ? (
              <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
            ) : (
              <UserButton>
                <UserButton.MenuItems>
                  {isAdmin ? (
                    <UserButton.Action
                      label="대시보드"
                      labelIcon={<LayoutDashboard className="w-4 h-4" />}
                      onClick={() => window.location.href = '/admin'}
                    />
                  ) : (
                    <UserButton.Action
                      label="대시보드"
                      labelIcon={<LayoutDashboard className="w-4 h-4" />}
                      onClick={() => window.location.href = '/dashboard'}
                    />
                  )}
                  {isContractor ? (
                    <UserButton.Action
                      label="업체 프로필 수정"
                      labelIcon={<Settings className="w-4 h-4" />}
                      onClick={handleContractorProfileEdit}
                    />
                  ) : (
                    <UserButton.Action
                      label="견적 요청 목록"
                      labelIcon={<List className="w-4 h-4" />}
                      onClick={() => window.location.href = '/quote-request/list'}
                    />
                  )}
                </UserButton.MenuItems>
              </UserButton>
            )}
          </Show>
        </div>
      </ClientOnly>
    </>
  );
}