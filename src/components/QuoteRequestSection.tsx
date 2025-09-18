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
    
    router.push('/quote-request/create');
  };

  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-teal-600/20 rounded-3xl p-12 border border-gray-700/50 backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            견적 요청하기
          </h2>
          <div className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto space-y-3">
            <p>간편하게 견적을 요청하고 여러 업체의 제안을 비교해보세요.</p>
            <p className="text-sm text-gray-400 pt-2">
              💡 회원가입 후 견적을 요청하면 견적 요청 목록에 저장됩니다.<br />
              회원가입하지 않고 견적을 요청할 수 있지만 제출한 견적 요청 내용을 확인할 수 없습니다.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <LoadingButton
              loading={isLoading}
              onClick={handleQuoteRequest}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl w-full sm:w-auto"
              loadingText="이동 중..."
            >
              무료 견적 요청
            </LoadingButton>
          </div>
        </div>
      </div>
    </section>
  );
}
