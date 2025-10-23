"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  User, 
  Heart, 
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";

// 캐로셀 컴포넌트
function ImageCarousel({ images, sectionName }: { images: string[], sectionName: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (images.length === 0) {
    return (
      <div className="w-1/2 flex items-center justify-center">
        <div className="aspect-[4/3] bg-gradient-to-br from-gray-800 to-gray-700 rounded-lg flex items-center justify-center">
          <span className="text-gray-500 text-sm">이미지가 없습니다</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-1/2 relative">
      <div className="aspect-[4/3] bg-gradient-to-br from-gray-800 to-gray-700 rounded-lg overflow-hidden relative">
        <Image 
          src={images[currentIndex]} 
          alt={`${sectionName} ${currentIndex + 1}`} 
          fill
          className="object-cover transition-opacity duration-300"
        />
        
        {images.length > 1 && (
          <>
            {/* 이전 버튼 */}
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            {/* 다음 버튼 */}
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            
            {/* 인디케이터 */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function JinnyParkClient() {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState("life-journey");

  // 섹션별 이미지 데이터 (Vercel Blob Storage)
  const sectionImages = {
    section1: ["https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-1-1.png"],
    section2: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-1.png",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-2.png", 
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-3.png"
    ],
    section3: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-1.jpeg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-2.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-3.png",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-4.jpg"
    ],
    section4: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-1.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-2.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-3.jpg"
    ],
    section5: [], // 이미지 없음
    section6: []  // 이미지 없음
  };

  // 홈으로 이동하는 함수
  const navigateToHome = () => {
    router.push("/");
    toast.success("홈으로 이동합니다");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      {/* Background Animation - test-taker-dashboard와 동일한 배경 효과 */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-blue-600/10 to-teal-600/10"></div>
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full bg-gradient-to-r from-gray-800/20 via-gray-700/20 to-gray-800/20" 
             style={{
               backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
               backgroundSize: '20px 20px'
             }}
        ></div>
      </div>

      <div className="flex min-h-screen relative z-10">
        {/* 사이드바 */}
        <aside className="w-[280px] bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-r border-gray-700/50 backdrop-blur-sm">
          <div className="p-6 space-y-4">
            {/* Jinny Park 메뉴 */}
            <div className="pt-6">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-purple-400 mb-4">
                <User className="w-5 h-5" />
                <span className="font-semibold">Jinny Park</span>
              </div>

              {/* JinnyPark 서브메뉴 */}
              <div className="space-y-2 pl-4">
                <div 
                  onClick={() => setActiveMenu("home")}
                  className={`p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                    activeMenu === "home" 
                      ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-purple-400 font-semibold"
                      : "text-gray-300 hover:bg-gradient-to-r hover:from-gray-800/30 hover:to-gray-700/30 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Home className="w-4 h-4" />
                    홈
                  </div>
                </div>
                <div 
                  onClick={() => setActiveMenu("career-journey")}
                  className={`p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                    activeMenu === "career-journey" 
                      ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-purple-400 font-semibold"
                      : "text-gray-300 hover:bg-gradient-to-r hover:from-gray-800/30 hover:to-gray-700/30 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ArrowRight className="w-4 h-4" />
                    경력 발자취
                  </div>
                </div>
                <div 
                  onClick={() => setActiveMenu("life-journey")}
                  className={`p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                    activeMenu === "life-journey" 
                      ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-purple-400 font-semibold"
                      : "text-gray-300 hover:bg-gradient-to-r hover:from-gray-800/30 hover:to-gray-700/30 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4" />
                    삶의 발자취
                  </div>
                </div>
                <div 
                  onClick={() => setActiveMenu("future-path")}
                  className={`p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                    activeMenu === "future-path" 
                      ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-purple-400 font-semibold"
                      : "text-gray-300 hover:bg-gradient-to-r hover:from-gray-800/30 hover:to-gray-700/30 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ArrowRight className="w-4 h-4" />
                    나아갈 길
                  </div>
                </div>
              </div>
            </div>

            {/* 홈으로 이동 버튼 */}
            <div className="border-t border-gray-700/50 pt-6">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 p-3 text-gray-300 hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-gray-700/50 hover:text-white rounded-xl transition-all duration-300" 
                onClick={navigateToHome}
              >
                <Home className="w-5 h-5" />
                <span className="font-semibold">홈으로 이동</span>
              </Button>
            </div>
          </div>
        </aside>

        {/* 메인 콘텐츠 */}
        <div className="flex-1">
          {/* Hero Section - test-taker-dashboard 스타일 적용 */}
          <section className="relative py-12 px-8 overflow-hidden">
            <div className="max-w-7xl mx-auto relative z-10">
              <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
                  <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
                    Jinny Park
                  </span>
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                  개인 포트폴리오 페이지
                </p>
              </div>
            </div>
            
            {/* Floating Elements */}
            <div className="absolute top-10 left-10 w-16 h-16 bg-purple-500/10 rounded-full animate-pulse"></div>
            <div className="absolute top-20 right-20 w-12 h-12 bg-blue-500/10 rounded-full animate-pulse delay-1000"></div>
          </section>

          {/* 메인 콘텐츠 영역 */}
          <main className="px-8 pb-12">
            <div className="max-w-7xl mx-auto">
              {/* 삶의 발자취 콘텐츠 */}
              {activeMenu === "life-journey" && (
                <div className="space-y-12">
                  {/* 전공 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section1} sectionName="전공" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">전공</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base">경영학 학사</p>
                            <p className="text-base">Brain Education 석사</p>
                            <p className="text-base">캘리포니아 국제대학교 (하와이) 미주 부총장</p>
                            <p className="text-base">자격증 : TESOL(영어교사) 자격증</p>
                            <p className="text-base">😅 운전면허증</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 나의 취미와 관심사 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section2} sectionName="나의 취미와 관심사" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">나의 취미와 관심사</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base mb-4"><strong className="text-[#D2CEC8]">삶을 지탱하는 아름다운 것들</strong></p>
                            <p className="text-base">🎯 인생의 철학</p>
                            <p className="text-base">· 가장 중요한 것: 소중한 사람들과 소중한 순간에 집중하는 것</p>
                            <p className="text-base">· 좌우명: &ldquo;내일이 없다고 생각하고, 매순간 모든 것에 최선을 다하자.&rdquo;</p>
                            <p className="text-base">삶의 한가운데에서 나를 지탱해 준 것들.</p>
                            <p className="text-base">몸을 움직이며, 마음을 다스리며, 세상과 나를 연결해 왔습니다.</p>
                            <p className="text-base">&ldquo;꾸준함은 진심, 실력은 가벼움! 재미는 나의 목표!&rdquo;</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 나의 삶을 이루는 것들 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section3} sectionName="나의 삶을 이루는 것들" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">나의 삶을 이루는 것들</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base"><strong className="text-[#D2CEC8]">📚 인생책</strong></p>
                            <p className="text-base">《사라트라》(헤르만 헤세) - &ldquo;당신이 사랑하는 것이 당신을 만들어 간다.&rdquo;</p>
                            <p className="text-base">《지금 알고 있는 것을 그때도 알았더라면》류시화 - &ldquo;내가 가장 두려워했던 일이 결국 나를 가장 성장시켰다.&rdquo;</p>
                            <p className="text-base">《아름다운 것들》(이해인 수녀) - &ldquo;사람이 사람에게 꽃이 될 수 있다면, 이 세상은 얼마나 아름다울까.&rdquo;</p>
                            <p className="text-base"><strong className="text-[#D2CEC8]">🎬 인생영화</strong></p>
                            <p className="text-base">쉰들러 리스트, 라스베가스를 떠나며, 벤자민 버튼의 시간은 거꾸로 간다, 가위손, 쇼생크 탈출</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 내가 좋아하는 것들 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section4} sectionName="내가 좋아하는 것들" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">내가 좋아하는 것들</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base"><strong className="text-[#D2CEC8]">💖 내가 좋아하는 것들</strong></p>
                            <p className="text-base">음식: 야채, 회, 양은 많지만 살은 안 찌는 음식</p>
                            <p className="text-base">과자: 짱구, 새우깡</p>
                            <p className="text-base">선물: 꽃, 그리고 향기로운 향수</p>
                            <p className="text-base">좋아하는 음악: 재즈, 클래식, 팝, 힙합까지 하루 종일 음악을 듣고 부른다면 행복한 시간</p>
                            <p className="text-base">취미: 여행 - 분기별 여행, 매년 한 달 살기</p>
                            <p className="text-base">세상은 넓고, 할 일은 너무 많아요!</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 삶의 이야기 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section5} sectionName="삶의 이야기" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">삶의 이야기</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base"><strong className="text-[#D2CEC8]">🌈 삶의 이야기</strong></p>
                            <p className="text-base">터닝포인트: 긍정심리학을 배우며, &lsquo;행복&rsquo;과 &lsquo;나의 강점&rsquo;이 삶의 방향이 되었어요.</p>
                            <p className="text-base">영감을 주는 것들: 깊은 생각을 나누는 사람, 추천받은 좋은 책, 그리고 산책 중의 깨달음들.</p>
                            <p className="text-base">자연이란: 힐링이고, 위로이고, 격려이며 행복입니다.</p>
                            <p className="text-base">내 멘토들: 나를 진심으로 사랑해주는 사람들.</p>
                            <p className="text-base">삶의 길 위에서: &ldquo;내 삶의 길 위엔 늘 좋은 사람들이 나타나 밝고 따뜻한 빛이 비추는 듯해요.&rdquo;</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 마무리 하며 섹션 */}
                  <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm">
                    <div className="p-8">
                      <div className="flex gap-12">
                        <ImageCarousel images={sectionImages.section6} sectionName="마무리 하며" />
                        <div className="w-1/2">
                          <div className="mb-8">
                            <h2 className="text-5xl font-thin text-[#D2CEC8] mb-6">마무리 하며</h2>
                            <div className="h-[2px] bg-gradient-to-r from-[#807769] to-transparent" style={{backgroundImage: 'repeating-linear-gradient(to right, #807769 0, #807769 1px, transparent 1px, transparent 2px)'}}></div>
                          </div>
                          <div className="space-y-4 text-[#B5AFA5] leading-relaxed">
                            <p className="text-base"><strong className="text-[#D2CEC8]">🍃 마무리하며</strong></p>
                            <p className="text-base">나는 26년 동안 사업을 하며 숫자와 씨름했지만, 사실 나는 무용한 것들을 더 사랑합니다.</p>
                            <p className="text-base"><strong className="text-[#D2CEC8]">무용하지만 소중한 것들</strong></p>
                            <p className="text-base">하늘, 바람, 별, 구름, 휘파람 소리, 웃음소리, 책 냄새, 아이의 미소,</p>
                            <p className="text-base">겨울나무의 앙상한 선, 정다운 친구들과의 말 없이 함께 하기</p>
                            <p className="text-base">&ldquo;진짜 나를 만난 순간은, 유용함이 아닌 &lsquo;무용한 시간들&rsquo; 속에서였습니다.&rdquo;</p>
                            <div className="flex justify-between items-center mt-8">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 px-4 py-2 border border-[#807769] rounded-full">
                                  <div className="w-6 h-6 bg-[#1B1D1E] rounded-full flex items-center justify-center">
                                    <Heart className="w-4 h-4 text-[#D2CEC8] fill-current" />
                                  </div>
                                </div>
                                <span className="text-[#B5AFA5] text-sm font-bold uppercase">Life Journey</span>
                              </div>
                              <div>
                                <span className="text-[#B5AFA5] text-xs uppercase">Share:</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 다른 메뉴들의 기본 콘텐츠 */}
              {activeMenu !== "life-journey" && (
                <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-xl shadow-xl backdrop-blur-sm p-8">
                  <div className="text-center py-16">
                    <h2 className="text-2xl font-bold text-white mb-4">
                      {activeMenu === "home" && "홈"}
                      {activeMenu === "career-journey" && "경력 발자취"}
                      {activeMenu === "future-path" && "나아갈 길"}
                    </h2>
                    <p className="text-gray-400">
                      {activeMenu === "home" && "홈 콘텐츠가 여기에 표시됩니다."}
                      {activeMenu === "career-journey" && "경력 발자취 콘텐츠가 여기에 표시됩니다."}
                      {activeMenu === "future-path" && "나아갈 길 콘텐츠가 여기에 표시됩니다."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
        
        {/* Floating Elements - test-taker-dashboard와 동일한 애니메이션 효과 */}
        <div className="absolute bottom-20 left-10 w-20 h-20 bg-purple-500/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-40 right-20 w-16 h-16 bg-blue-500/10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-teal-500/10 rounded-full animate-pulse delay-2000"></div>
      </div>
    </div>
  );
}
