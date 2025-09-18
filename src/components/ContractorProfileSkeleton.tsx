'use client'

import React from 'react'
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function ContractorProfileSkeleton() {
  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] overflow-auto">
      <div className="min-h-screen">
        {/* 브레드크럼 스켈레톤 */}
        <div className="bg-gray-900/20 border-b border-gray-800/50 px-6 py-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center space-x-2">
              <div className="h-4 bg-gray-700 rounded w-12 animate-pulse"></div>
              <div className="w-2 h-2 bg-gray-700 rounded-full animate-pulse"></div>
              <div className="h-4 bg-gray-700 rounded w-20 animate-pulse"></div>
              <div className="w-2 h-2 bg-gray-700 rounded-full animate-pulse"></div>
              <div className="h-4 bg-gray-700 rounded w-24 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* 헤더 스켈레톤 */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="text-center mb-8">
            <div className="h-8 bg-gray-700 rounded w-48 mx-auto mb-4 animate-pulse"></div>
            <div className="h-5 bg-gray-700 rounded w-64 mx-auto animate-pulse"></div>
          </div>

          {/* 탭 스켈레톤 */}
          <div className="mb-8">
            <div className="grid grid-cols-5 bg-gray-800/50 border border-gray-700 rounded-lg p-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={`tab-skeleton-${index}`}
                  className="h-8 bg-gray-700 rounded animate-pulse mx-1"
                />
              ))}
            </div>
          </div>

          {/* 폼 스켈레톤 */}
          <div className="space-y-8">
            {/* 기본 정보 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-24 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 첫 번째 행 - 업체명, 연락처 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-16 animate-pulse"></div>
                    <div className="h-10 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-16 animate-pulse"></div>
                    <div className="h-10 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                    <div className="h-3 bg-gray-700 rounded w-48 animate-pulse"></div>
                  </div>
                </div>

                {/* 업체 소개 */}
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-32 animate-pulse"></div>
                  <div className="h-32 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                </div>

                {/* 지역, 이동거리 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-24 animate-pulse"></div>
                    <div className="h-10 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-28 animate-pulse"></div>
                    <div className="h-10 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 업체 상세 정보 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-32 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={`detail-${index}`} className="space-y-2">
                      <div className="h-4 bg-gray-700 rounded w-20 animate-pulse"></div>
                      <div className="h-10 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 인증 및 자격 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-24 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={`cert-${index}`} className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <div className="w-4 h-4 bg-gray-700 rounded animate-pulse"></div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-700 rounded w-24 animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 결제 설정 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-20 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={`payment-${index}`} className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <div className="w-4 h-4 bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-700 rounded w-16 animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 서비스 상세설명 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-32 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-28 animate-pulse"></div>
                  <div className="h-48 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>

            {/* 경력 카드 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-700 rounded w-12 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-24 animate-pulse"></div>
                  <div className="h-36 bg-gray-800/50 border border-gray-600 rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>

            {/* 저장 버튼 스켈레톤 */}
            <div className="flex justify-center pt-6">
              <div className="w-full max-w-md h-12 bg-gray-700 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* 로딩 중 표시 */}
        <div className="fixed bottom-8 right-8 z-10">
          <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-4 shadow-xl backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="w-5 h-5 rounded-full border-2 border-gray-600 border-t-blue-400 animate-spin"></div>
              <span className="text-gray-200 font-medium">업체 정보 불러오는 중...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
