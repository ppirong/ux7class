"use client";

import { useState } from "react";
import { LoadingButton } from "@/components/ui/loading-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Save, Send, Trash2, Plus, Settings } from "lucide-react";

export default function LoadingButtonDemo() {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const toggleLoading = (key: string) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    
    // 3초 후 자동으로 로딩 해제
    if (!loadingStates[key]) {
      setTimeout(() => {
        setLoadingStates(prev => ({
          ...prev,
          [key]: false
        }));
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* 헤더 */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
            LoadingButton 컴포넌트 데모
          </h1>
          <p className="text-slate-300 text-lg">
            contractor/3?tab=포트폴리오 페이지의 &quot;포트폴리오 로딩 중&quot; 디자인을 기반으로 한 로딩 버튼 컴포넌트
          </p>
          <Badge className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 text-pink-300 border border-pink-500/40">
            PortfolioTab 스타일 적용
          </Badge>
        </div>

        {/* Variant 데모 */}
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 mr-3">
                <Settings className="w-5 h-5 text-white" />
              </div>
              버튼 Variant
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Default */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Default</h4>
                <LoadingButton
                  loading={loadingStates.default}
                  loadingText="처리 중..."
                  onClick={() => toggleLoading('default')}
                  className="w-full"
                >
                  기본 버튼
                </LoadingButton>
              </div>

              {/* Destructive */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Destructive</h4>
                <LoadingButton
                  variant="destructive"
                  loading={loadingStates.destructive}
                  loadingText="삭제 중..."
                  onClick={() => toggleLoading('destructive')}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4" />
                  삭제하기
                </LoadingButton>
              </div>

              {/* Outline */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Outline</h4>
                <LoadingButton
                  variant="outline"
                  loading={loadingStates.outline}
                  loadingText="다운로드 중..."
                  onClick={() => toggleLoading('outline')}
                  className="w-full"
                >
                  <Download className="w-4 h-4" />
                  다운로드
                </LoadingButton>
              </div>

              {/* Secondary */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Secondary</h4>
                <LoadingButton
                  variant="secondary"
                  loading={loadingStates.secondary}
                  loadingText="저장 중..."
                  onClick={() => toggleLoading('secondary')}
                  className="w-full"
                >
                  <Save className="w-4 h-4" />
                  저장하기
                </LoadingButton>
              </div>

              {/* Ghost */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Ghost</h4>
                <LoadingButton
                  variant="ghost"
                  loading={loadingStates.ghost}
                  loadingText="전송 중..."
                  onClick={() => toggleLoading('ghost')}
                  className="w-full"
                >
                  <Send className="w-4 h-4" />
                  전송하기
                </LoadingButton>
              </div>

              {/* Link */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">Link</h4>
                <LoadingButton
                  variant="link"
                  loading={loadingStates.link}
                  loadingText="추가 중..."
                  onClick={() => toggleLoading('link')}
                  className="w-full"
                >
                  <Plus className="w-4 h-4" />
                  추가하기
                </LoadingButton>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Size 데모 */}
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 mr-3">
                <Settings className="w-5 h-5 text-white" />
              </div>
              버튼 크기
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              {/* Small */}
              <LoadingButton
                size="sm"
                loading={loadingStates.small}
                loadingText="로딩..."
                onClick={() => toggleLoading('small')}
              >
                Small
              </LoadingButton>

              {/* Default */}
              <LoadingButton
                loading={loadingStates.medium}
                loadingText="로딩 중..."
                onClick={() => toggleLoading('medium')}
              >
                Default
              </LoadingButton>

              {/* Large */}
              <LoadingButton
                size="lg"
                loading={loadingStates.large}
                loadingText="처리 중입니다..."
                onClick={() => toggleLoading('large')}
              >
                Large
              </LoadingButton>

              {/* Icon */}
              <LoadingButton
                size="icon"
                loading={loadingStates.icon}
                onClick={() => toggleLoading('icon')}
              >
                {!loadingStates.icon && <Plus className="w-4 h-4" />}
              </LoadingButton>
            </div>
          </CardContent>
        </Card>

        {/* 실제 사용 예시 */}
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 mr-3">
                <Settings className="w-5 h-5 text-white" />
              </div>
              실제 사용 예시 - PortfolioTab 스타일
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 포트폴리오 스타일 예시 */}
            <div className="p-6 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-xl border border-purple-500/20">
              <h4 className="text-lg font-semibold text-purple-300 mb-4">포트폴리오 로딩과 동일한 스타일</h4>
              <div className="flex flex-wrap gap-4">
                <LoadingButton
                  loading={loadingStates.portfolio1}
                  loadingText="포트폴리오 로딩 중..."
                  onClick={() => toggleLoading('portfolio1')}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  포트폴리오 불러오기
                </LoadingButton>

                <LoadingButton
                  variant="outline"
                  loading={loadingStates.portfolio2}
                  loadingText="업로드 중..."
                  onClick={() => toggleLoading('portfolio2')}
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                >
                  이미지 업로드
                </LoadingButton>
              </div>
            </div>

            {/* 코드 예시 */}
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50">
              <h4 className="text-sm font-medium text-slate-300 mb-2">사용 방법</h4>
              <pre className="text-sm text-slate-400 overflow-x-auto">
{`import { LoadingButton } from "@/components/ui/loading-button";

// 기본 사용법
<LoadingButton
  loading={isLoading}
  loadingText="로딩 중..."
  onClick={handleClick}
>
  버튼 텍스트
</LoadingButton>

// 커스텀 스피너 색상
<LoadingButton
  loading={isLoading}
  loadingText="처리 중..."
  spinnerClassName="border-blue-400"
  onClick={handleClick}
>
  커스텀 버튼
</LoadingButton>`}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* 테스트 컨트롤 */}
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border-slate-600/40 shadow-xl backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white">테스트 컨트롤</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLoadingStates({})}
                className="border-slate-600 text-slate-300 hover:bg-slate-700/50"
              >
                모든 로딩 상태 초기화
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allKeys = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link', 'small', 'medium', 'large', 'icon', 'portfolio1', 'portfolio2'];
                  const newStates: Record<string, boolean> = {};
                  allKeys.forEach(key => newStates[key] = true);
                  setLoadingStates(newStates);
                }}
                className="border-slate-600 text-slate-300 hover:bg-slate-700/50"
              >
                모든 버튼 로딩 시작
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}