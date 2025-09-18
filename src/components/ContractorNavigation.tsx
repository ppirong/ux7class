'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface ContractorNavigationProps {
  contractorId: number;
}

interface ContractorNavigation {
  prevContractor: { id: number; businessName: string } | null;
  nextContractor: { id: number; businessName: string } | null;
  currentIndex: number;
  totalCount: number;
}

export default function ContractorNavigation({ contractorId }: ContractorNavigationProps) {
  const [navigation, setNavigation] = useState<ContractorNavigation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchNavigation() {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/contractor/navigation/${contractorId}`);
        
        if (!response.ok) {
          throw new Error('네비게이션 정보를 가져올 수 없습니다.');
        }

        const data = await response.json();
        setNavigation(data.navigation);
      } catch (error) {
        console.error('업체 네비게이션 조회 오류:', error);
        toast.error('업체 네비게이션을 불러올 수 없습니다.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchNavigation();
  }, [contractorId]);

  const navigateToContractor = (targetContractorId: number) => {
    router.push(`/contractor/${targetContractorId}`);
  };

  if (isLoading) {
    return (
      <div className="mb-8">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
        </div>
      </div>
    );
  }

  if (!navigation || navigation.totalCount <= 1) {
    return null;
  }

  return (
    <>
      {/* 데스크톱 네비게이션 */}
      <div className="mb-8 hidden md:block">
        <div className="flex items-center justify-between bg-gradient-to-r from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 md:p-6 shadow-2xl">
          {/* 이전 업체 */}
          <div className="flex-1">
            {navigation.prevContractor ? (
              <button
                onClick={() => navigateToContractor(navigation.prevContractor!.id)}
                className="group flex items-center space-x-3 text-left w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                  <ChevronLeft className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1">이전 업체</p>
                  <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {navigation.prevContractor.businessName}
                  </p>
                </div>
              </button>
            ) : (
              <div className="p-3">
                <div className="flex items-center space-x-3 opacity-30">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <ChevronLeft className="w-5 h-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">이전 업체</p>
                    <p className="text-sm text-gray-500">첫 번째 업체</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 중앙 인디케이터 */}
          <div className="flex-shrink-0 mx-4 md:mx-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                {navigation.currentIndex} / {navigation.totalCount}
              </div>
              <p className="text-xs text-gray-400 mt-2">업체 프로필</p>
            </div>
          </div>

          {/* 다음 업체 */}
          <div className="flex-1">
            {navigation.nextContractor ? (
              <button
                onClick={() => navigateToContractor(navigation.nextContractor!.id)}
                className="group flex items-center justify-end space-x-3 text-right w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1">다음 업체</p>
                  <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {navigation.nextContractor.businessName}
                  </p>
                </div>
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                  <ChevronRight className="w-5 h-5 text-white" />
                </div>
              </button>
            ) : (
              <div className="p-3">
                <div className="flex items-center justify-end space-x-3 opacity-30">
                  <div>
                    <p className="text-xs text-gray-500">다음 업체</p>
                    <p className="text-sm text-gray-500">마지막 업체</p>
                  </div>
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 모바일 네비게이션 */}
      <div className="mb-6 md:hidden">
        <div className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-3 shadow-xl">
          <div className="flex items-center justify-between">
            {/* 이전 버튼 */}
            <button
              onClick={() => navigation.prevContractor && navigateToContractor(navigation.prevContractor.id)}
              disabled={!navigation.prevContractor}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                navigation.prevContractor
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25'
                  : 'bg-gray-600 opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>

            {/* 현재 위치 및 제목 */}
            <div className="flex-1 mx-3 text-center">
              <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-lg px-3 py-1 mb-1">
                <span className="text-xs font-bold text-purple-300">
                  {navigation.currentIndex} / {navigation.totalCount}
                </span>
              </div>
              <p className="text-xs text-gray-400 truncate">업체 탐색</p>
            </div>

            {/* 다음 버튼 */}
            <button
              onClick={() => navigation.nextContractor && navigateToContractor(navigation.nextContractor.id)}
              disabled={!navigation.nextContractor}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                navigation.nextContractor
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25'
                  : 'bg-gray-600 opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
