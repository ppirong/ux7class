import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { portfolios, contractors } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// 공개 포트폴리오 조회 (GET) - 인증 없이 접근 가능
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const portfolioId = parseInt(id);
    if (isNaN(portfolioId)) {
      return NextResponse.json({ error: '올바르지 않은 포트폴리오 ID입니다.' }, { status: 400 });
    }

    // 공개 포트폴리오 조회 (시공업체 정보와 함께)
    const portfolio = await db
      .select({
        id: portfolios.id,
        title: portfolios.title,
        description: portfolios.description,
        serviceType: portfolios.serviceType,
        projectDuration: portfolios.projectDuration,
        projectCost: portfolios.projectCost,
        projectYear: portfolios.projectYear,
        location: portfolios.location,
        images: portfolios.images,
        isPublic: portfolios.isPublic,
        createdAt: portfolios.createdAt,
        // 시공업체 정보 추가
        contractorBusinessName: contractors.businessName,
        contractorAverageRating: contractors.averageRating,
        contractorTotalReviews: contractors.totalReviews,
        contractorIsVerified: contractors.isVerified,
        contractorResponseTimeHours: contractors.responseTimeHours,
      })
      .from(portfolios)
      .innerJoin(contractors, eq(portfolios.contractorId, contractors.id))
      .where(
        and(
          eq(portfolios.id, portfolioId),
          eq(portfolios.isPublic, true) // 공개 포트폴리오만 조회
        )
      )
      .limit(1);

    if (portfolio.length === 0) {
      return NextResponse.json({ error: '포트폴리오를 찾을 수 없습니다.' }, { status: 404 });
    }

    const portfolioData = portfolio[0];
    
    return NextResponse.json({ 
      portfolio: {
        id: portfolioData.id,
        title: portfolioData.title,
        description: portfolioData.description,
        serviceType: portfolioData.serviceType,
        projectDuration: portfolioData.projectDuration,
        projectCost: portfolioData.projectCost?.toString() || '0',
        projectYear: portfolioData.projectYear,
        location: portfolioData.location,
        images: portfolioData.images,
        isPublic: portfolioData.isPublic,
        createdAt: portfolioData.createdAt.toISOString(),
        contractor: {
          businessName: portfolioData.contractorBusinessName,
          averageRating: portfolioData.contractorAverageRating?.toString() || '0',
          totalReviews: portfolioData.contractorTotalReviews,
          isVerified: portfolioData.contractorIsVerified,
          responseTimeHours: portfolioData.contractorResponseTimeHours,
        }
      }
    });

  } catch (error) {
    console.error('공개 포트폴리오 조회 오류:', error);
    return NextResponse.json({ error: '포트폴리오를 조회하는데 실패했습니다.' }, { status: 500 });
  }
}
