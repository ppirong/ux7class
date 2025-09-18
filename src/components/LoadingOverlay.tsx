'use client'

import React from 'react'
import { useLoading } from '@/context/LoadingContext'
import { Card, CardContent } from "@/components/ui/card"

export function LoadingOverlay() {
  const { isLoading } = useLoading()

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] overflow-auto">
      <div className="min-h-screen">
        {/* 로딩 헤더 */}
        <div className="py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="h-8 bg-gray-700 rounded w-64 mx-auto mb-4 animate-pulse"></div>
              <div className="h-5 bg-gray-700 rounded w-96 mx-auto animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* 스켈레톤 업체 그리드 */}
        <div className="py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="h-10 bg-gray-700 rounded w-48 mx-auto mb-4 animate-pulse"></div>
              <div className="h-5 bg-gray-700 rounded w-80 mx-auto animate-pulse"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, index) => (
                <Card 
                  key={`contractor-skeleton-${index}`} 
                  className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl animate-pulse"
                >
                  {/* Header */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full bg-gray-700"></div>
                        <div>
                          <div className="h-5 bg-gray-700 rounded w-32 mb-2"></div>
                          <div className="h-3 bg-gray-700 rounded w-24"></div>
                        </div>
                      </div>
                      <div className="h-6 bg-gray-700 rounded w-12"></div>
                    </div>

                    {/* Badges */}
                    <div className="flex space-x-2 mb-4">
                      <div className="h-6 bg-gray-700 rounded w-16"></div>
                      <div className="h-6 bg-gray-700 rounded w-20"></div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2 mb-4">
                      <div className="h-4 bg-gray-700 rounded w-full"></div>
                      <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-gray-700 rounded"></div>
                        <div>
                          <div className="h-4 bg-gray-700 rounded w-12 mb-1"></div>
                          <div className="h-3 bg-gray-700 rounded w-16"></div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-gray-700 rounded"></div>
                        <div>
                          <div className="h-4 bg-gray-700 rounded w-16 mb-1"></div>
                          <div className="h-3 bg-gray-700 rounded w-12"></div>
                        </div>
                      </div>
                    </div>

                    {/* Portfolio Count */}
                    <div className="p-3 bg-gray-800/50 rounded-lg mb-4">
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-700 rounded w-24"></div>
                        <div className="h-4 bg-gray-700 rounded w-20"></div>
                      </div>
                    </div>

                    {/* Button */}
                    <div className="h-10 bg-gray-700 rounded-lg w-full"></div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* 스켈레톤 포트폴리오 섹션 */}
        <div className="py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="h-10 bg-gray-700 rounded w-56 mx-auto mb-4 animate-pulse"></div>
              <div className="h-5 bg-gray-700 rounded w-72 mx-auto animate-pulse"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <Card key={`portfolio-skeleton-${index}`} className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 animate-pulse">
                  <div className="aspect-video bg-gray-700 rounded-t-lg"></div>
                  <CardContent className="p-4 space-y-3">
                    <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* 로딩 중 표시 */}
        <div className="fixed bottom-8 right-8 z-10">
          <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-lg p-4 shadow-xl backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="w-5 h-5 rounded-full border-2 border-gray-600 border-t-blue-400 animate-spin"></div>
              <span className="text-gray-200 font-medium">로딩 중...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
