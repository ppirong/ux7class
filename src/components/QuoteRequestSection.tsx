'use client';

import { useRouter } from 'next/navigation';
import { LoadingButton } from '@/components/ui/loading-button';
import { useState } from 'react';

export default function QuoteRequestSection() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleQuoteRequest = async () => {
    setIsLoading(true);
    
    // 약간의 지연을 두어 로딩 상태를 보여줌
    await new Promise(resolve => setTimeout(resolve, 300));
    
    router.push('/ux-evaluation-request/create');
  };

  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-teal-600/20 rounded-3xl p-12 border border-gray-700/50 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            UX 평가 요청하기
          </h2>
          <div className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto space-y-3">
            <p>사이트 UX 수준이 7 Class 중에서 어느 단계에 해당하는지 평가해 보세요. 사이트 어디에 어떤 문제가 있는지 찾아서 보여줍니다.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <LoadingButton
              loading={isLoading}
              onClick={handleQuoteRequest}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl w-full sm:w-auto"
              loadingText="이동 중..."
            >
              UX 평가 요청하기
            </LoadingButton>
          </div>
        </div>
      </div>
    </section>
  );
}
