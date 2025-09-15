import { Suspense } from 'react'
import { CheckCircle, Mail, Phone, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'
import { defaultBreadcrumbItems } from '@/lib/breadcrumb-items'
import Link from 'next/link'
import Image from 'next/image'

export const metadata = {
  title: '견적 요청 완료 - 단열/결로 시공 전문',
  description: '견적 요청이 성공적으로 접수되었습니다.',
}

interface QuoteRequestSuccessPageProps {
  searchParams: Promise<{
    email?: string
    isLoggedIn?: string
  }>
}

export default async function QuoteRequestSuccessPage({ 
  searchParams 
}: QuoteRequestSuccessPageProps) {
  const params = await searchParams
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
        <div className="text-white text-lg">페이지를 불러오는 중...</div>
      </div>
    }>
      <BreadcrumbWrapper
        pageName="quote-request-success"
        breadcrumbItem={defaultBreadcrumbItems.quoteRequestSuccess()}
      >
        <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] py-8 px-6">
          <div className="max-w-2xl mx-auto">
            <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <CardTitle className="text-3xl font-bold text-white mb-2">
                  견적 요청이 완료되었습니다!
                </CardTitle>
                <p className="text-gray-400">
                  전문 업체에서 빠른 시일 내에 연락드릴 예정입니다.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-blue-600/10 border border-blue-600/20 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Mail className="w-5 h-5 mr-2 text-blue-400" />
                    처리 안내
                  </h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start">
                      <span className="block w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      견적 요청 내용이 전문 업체에 전달되었습니다.
                    </li>
                    {params.isLoggedIn === 'false' && params.email && (
                      <li className="flex items-start">
                        <span className="block w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        견적 요청 내용이&nbsp;<span className="text-blue-400 font-medium">{params.email}</span>로 발송되었습니다.
                      </li>
                    )}
                    {params.isLoggedIn === 'true' && (
                      <li className="flex items-start">
                        <span className="block w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        견적 요청 목록은 화면 우측 상단에 있는 사용자 버튼을 클릭하면 찾을 수 있습니다.
                      </li>
                    )}
                    <li className="flex items-start">
                      <span className="block w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      업체에서 24시간 내에 연락드릴 예정입니다.
                    </li>
                    <li className="flex items-start">
                      <span className="block w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      정확한 견적을 위해 현장 방문 상담이 필요할 수 있습니다.
                    </li>
                  </ul>
                  
                  {params.isLoggedIn === 'true' && (
                    <div className="mt-6 flex justify-center">
                      <Image
                        src="/견적요청목록.png"
                        alt="견적 요청 목록 찾기 가이드"
                        width={400}
                        height={300}
                        className="rounded-lg border border-gray-700/50 bg-gray-800/50"
                      />
                    </div>
                  )}
                </div>

                <div className="bg-orange-600/10 border border-orange-600/20 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Phone className="w-5 h-5 mr-2 text-orange-400" />
                    연락받지 못한 경우
                  </h3>
                  <p className="text-gray-300 mb-4">
                    24시간 내에 연락을 받지 못하신 경우, 아래 연락처로 문의해주세요.
                  </p>
                  <div className="space-y-2 text-gray-300">
                    <p>• 핸드폰: 010-8887-4728</p>
                    <p>• 이메일: ppirongjsp@gmail.com</p>
                    <p>• 이메일: ppirong@daum.net</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <Link href="/" className="flex-1">
                    <Button 
                      variant="outline" 
                      className="w-full border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      <Home className="w-4 h-4 mr-2" />
                      홈으로 돌아가기
                    </Button>
                  </Link>
                  <Link href="/quote-request/create" className="flex-1">
                    <Button 
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      새 견적 요청
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </BreadcrumbWrapper>
    </Suspense>
  )
}
