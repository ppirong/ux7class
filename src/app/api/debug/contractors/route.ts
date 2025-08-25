import { NextResponse } from 'next/server';
import { getContractorsWithSummary } from '@/db/queries/contractors';

export async function GET() {
  try {
    console.log('=== 디버그: 업체 목록 조회 시작 ===');
    
    const contractors = await getContractorsWithSummary(50); // 더 많이 조회
    
    const debugInfo = {
      timestamp: new Date().toISOString(),
      totalCount: contractors.length,
      contractors: contractors.map(c => ({
        id: c.id,
        businessName: c.businessName,
        location: c.location,
        portfolioCount: c.portfolioCount,
        mediaCount: c.mediaCount
      })),
      environment: process.env.NODE_ENV,
      databaseUrl: process.env.DATABASE_URL ? 'Connected' : 'Not configured'
    };
    
    console.log('=== 디버그: 업체 목록 조회 완료 ===', debugInfo);
    
    return NextResponse.json(debugInfo);
  } catch (error) {
    console.error('디버그 API 오류:', error);
    return NextResponse.json(
      { 
        error: '업체 목록 조회 실패', 
        message: error instanceof Error ? error.message : '알 수 없는 오류',
        timestamp: new Date().toISOString()
      }, 
      { status: 500 }
    );
  }
}
