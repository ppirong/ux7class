import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { portfoliosTable, contractorsTable } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// 공개 포트폴리오 조회 (GET) - 인증 없이 접근 가능
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const portfolioId = parseInt(params.id);
    if (isNaN(portfolioId)) {
      return NextResponse.json({ error: '올바르지 않은 포트폴리오 ID입니다.' }, { status: 400 });
    }

    // 공개 포트폴리오 조회 (시공업체 정보와 함께)
    const portfolio = await db
      .select({
        id: portfoliosTable.id,
        title: portfoliosTable.title,
        description: portfoliosTable.description,
        serviceType: portfoliosTable.serviceType,
        projectDuration: portfoliosTable.projectDuration,
        projectCost: portfoliosTable.projectCost,
        projectYear: portfoliosTable.projectYear,
        location: portfoliosTable.location,
        images: portfoliosTable.images,
        isPublic: portfoliosTable.isPublic,
        createdAt: portfoliosTable.createdAt,
        // 시공업체 정보 추가
        contractorBusinessName: contractorsTable.businessName,
        contractorAverageRating: contractorsTable.averageRating,
        contractorTotalReviews: contractorsTable.totalReviews,
        contractorIsVerified: contractorsTable.isVerified,
        contractorResponseTimeHours: contractorsTable.responseTimeHours,
      })
      .from(portfoliosTable)
      .innerJoin(contractorsTable, eq(portfoliosTable.contractorId, contractorsTable.id))
      .where(
        and(
          eq(portfoliosTable.id, portfolioId),
          eq(portfoliosTable.isPublic, true) // 공개 포트폴리오만 조회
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
