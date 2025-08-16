'use client';

import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Building, Settings } from "lucide-react";
import ClientOnly from "./ClientOnly";

export default function AuthButtons() {
  return (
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
        <SignedOut>
          <SignInButton mode="modal">
            <Button variant="outline" size="sm">
              로그인
            </Button>
          </SignInButton>
          <SignUpButton mode="modal">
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
        </SignedOut>
        <SignedIn>
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Action
                label="업체 프로필 수정"
                labelIcon={<Settings className="w-4 h-4" />}
                onClick={() => window.location.href = '/contractor-register?mode=edit'}
              />
            </UserButton.MenuItems>
          </UserButton>
        </SignedIn>
      </div>
    </ClientOnly>
  );
}