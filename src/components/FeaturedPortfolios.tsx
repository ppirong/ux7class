"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Star, 
  MapPin, 
  ChevronRight,
  Image as ImageIcon,
  DollarSign,
  Building2
} from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Portfolio {
  id: number;
  contractorId: number;
  title: string;
  description: string | null;
  serviceType: string;
  projectDuration: number | null;
  projectCost: string | null;
  location: string | null;
  images: unknown;
  videos: unknown;
  customerSatisfaction: number | null;
  customerTestimonial: string | null;
  projectYear: number | null;
  isPublic: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  businessName: string;
  contractorLocation: string;
  averageRating: string | null;
  totalReviews: number | null;
}

interface FeaturedPortfoliosProps {
  portfolios: Portfolio[];
}

export default function FeaturedPortfolios({ portfolios }: FeaturedPortfoliosProps) {
  const router = useRouter();

  const handlePortfolioClick = (contractorId: number) => {
    router.push(`/contractor/${contractorId}?tab=포트폴리오`);
  };

  const handleContractorClick = (contractorId: number) => {
    router.push(`/contractor/${contractorId}`);
  };

  // 시공업체별로 포트폴리오 그룹화
  const groupedPortfolios = portfolios.reduce((acc, portfolio) => {
    const contractorId = portfolio.contractorId;
    if (!acc[contractorId]) {
      acc[contractorId] = {
        contractor: {
          id: contractorId,
          businessName: portfolio.businessName,
          location: portfolio.contractorLocation,
          averageRating: portfolio.averageRating,
          totalReviews: portfolio.totalReviews,
        },
        portfolios: []
      };
    }
    acc[contractorId].portfolios.push(portfolio);
    return acc;
  }, {} as Record<number, { contractor: { id: number; businessName: string; location: string; averageRating: string | null; totalReviews: number | null }; portfolios: Portfolio[] }>);

  return (
    <div className="space-y-12">
      {Object.values(groupedPortfolios).map(({ contractor, portfolios: contractorPortfolios }) => (
        <div key={contractor.id} className="space-y-6">
          {/* 시공업체 헤더 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl">
                <Building2 className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {contractor.businessName}
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{contractor.location}</span>
                  </div>
                  {contractor.averageRating && (
                    <div className="flex items-center space-x-1 bg-yellow-500/20 px-2 py-1 rounded">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-yellow-400 font-medium">
                        {contractor.averageRating}
                      </span>
                      <span className="text-gray-400">
                        ({contractor.totalReviews})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Button 
              variant="outline"
              className="bg-gray-800/50 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white"
              onClick={() => handleContractorClick(contractor.id)}
            >
              업체 보기
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {/* 포트폴리오 그리드 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contractorPortfolios.map((portfolio) => (
              <Card 
                key={portfolio.id} 
                className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 hover:border-gray-600/50 transition-all duration-300 hover:scale-[1.02] shadow-xl hover:shadow-2xl cursor-pointer overflow-hidden"
                onClick={() => handlePortfolioClick(portfolio.contractorId)}
              >
                {/* Portfolio Image */}
                <div className="relative h-48 bg-gradient-to-br from-purple-600/20 to-blue-600/20">
                  {portfolio.images && Array.isArray(portfolio.images) && portfolio.images.length > 0 ? (
                    <Image
                      src={(portfolio.images as string[])[0]}
                      alt={portfolio.title}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  
                  {/* Service Type Badge */}
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-purple-500/80 text-white border-none">
                      {portfolio.serviceType}
                    </Badge>
                  </div>

                  {/* Project Year */}
                  {portfolio.projectYear && (
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-gray-800/80 text-gray-300 border-none">
                        {portfolio.projectYear}년
                      </Badge>
                    </div>
                  )}
                </div>

                <CardContent className="p-6">
                  {/* Portfolio Title */}
                  <h4 className="text-lg font-bold text-white mb-2 line-clamp-2">
                    {portfolio.title}
                  </h4>

                  {/* Portfolio Description */}
                  <p className="text-gray-300 text-sm leading-relaxed mb-4 line-clamp-2">
                    {portfolio.description || "전문적인 시공 사례입니다."}
                  </p>

                  {/* Portfolio Details */}
                  <div className="space-y-2 mb-4">
                    {portfolio.location && (
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>{portfolio.location}</span>
                      </div>
                    )}
                    
                    {portfolio.projectCost && (
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <DollarSign className="w-4 h-4" />
                        <span>{Number(portfolio.projectCost).toLocaleString()}원</span>
                      </div>
                    )}

                    {portfolio.customerSatisfaction && (
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span>고객 만족도 {portfolio.customerSatisfaction}/5</span>
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2 rounded-lg font-medium transition-all duration-200 hover:scale-[1.02] shadow-lg hover:shadow-xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePortfolioClick(portfolio.contractorId);
                    }}
                  >
                    상세보기
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
