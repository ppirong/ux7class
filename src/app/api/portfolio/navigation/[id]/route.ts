import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioById } from '@/db/queries/portfolios';
import { getPortfolioNavigation } from '@/db/queries/portfolios';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const portfolioId = parseInt(resolvedParams.id, 10);

    if (isNaN(portfolioId)) {
      return NextResponse.json(
        { error: '유효하지 않은 포트폴리오 ID입니다.' },
        { status: 400 }
      );
    }

    // 현재 포트폴리오 정보 조회
    const currentPortfolio = await getPortfolioById(portfolioId);
    
    if (!currentPortfolio) {
      return NextResponse.json(
        { error: '포트폴리오를 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    // 네비게이션 정보 조회
    const navigation = await getPortfolioNavigation(
      currentPortfolio.contractorId, 
      portfolioId
    );

    return NextResponse.json({
      navigation,
      contractorId: currentPortfolio.contractorId
    });

  } catch (error) {
    console.error('포트폴리오 네비게이션 조회 오류:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
