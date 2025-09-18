import { NextRequest, NextResponse } from 'next/server';
import { getContractorById, getContractorNavigation } from '@/db/queries/contractors';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const contractorId = parseInt(resolvedParams.id, 10);

    if (isNaN(contractorId)) {
      return NextResponse.json(
        { error: '유효하지 않은 업체 ID입니다.' },
        { status: 400 }
      );
    }

    // 현재 업체 정보 조회
    const currentContractor = await getContractorById(contractorId);
    
    if (!currentContractor) {
      return NextResponse.json(
        { error: '업체를 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    // 네비게이션 정보 조회
    const navigation = await getContractorNavigation(contractorId);

    return NextResponse.json({
      navigation,
      contractorId: currentContractor.id
    });

  } catch (error) {
    console.error('업체 네비게이션 조회 오류:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
