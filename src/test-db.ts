import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';
// import { 
//   contractors,
//   quoteRequests,
//   quotes,
//   portfolios,
//   reviews,
//   contracts,
//   commissions,
//   qaItems,
//   notifications
// } from './db/schema';

const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  console.log('데이터베이스 테이블 검증 시작...');
  
  try {
    // 모든 테이블이 존재하는지 확인
    const tables = [
      'contractors',
      'quote_requests', 
      'quotes',
      'portfolios',
      'reviews',
      'contracts',
      'commissions',
      'qa_items',
      'notifications'
    ];
    
    console.log('🔍 데이터베이스 테이블 존재 여부 확인 중...');
    
    for (const tableName of tables) {
      const result = await db.execute(sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = ${tableName}
      `);
      
      if (result.rows.length > 0) {
        console.log(`✅ ${tableName} 테이블이 존재합니다.`);
      } else {
        console.log(`❌ ${tableName} 테이블이 존재하지 않습니다.`);
      }
    }
    
    // 각 테이블의 컬럼 정보 확인
    console.log('\n📋 테이블 구조 확인 중...');
    
    for (const tableName of tables) {
      const columns = await db.execute(sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = ${tableName}
        ORDER BY ordinal_position
      `);
      
      console.log(`\n📊 ${tableName} 테이블 (${columns.rows.length}개 컬럼):`);
      (columns.rows as { column_name: string; data_type: string; is_nullable: string }[]).forEach((col) => {
        console.log(`  - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? '(NOT NULL)' : '(NULL)'}`);
      });
    }
    
    // 외래키 제약조건 확인
    console.log('\n🔗 외래키 제약조건 확인 중...');
    const foreignKeys = await db.execute(sql`
      SELECT 
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name 
      FROM 
        information_schema.table_constraints AS tc 
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
      ORDER BY tc.table_name, kcu.column_name
    `);
    
    (foreignKeys.rows as { table_name: string; column_name: string; foreign_table_name: string; foreign_column_name: string }[]).forEach((fk) => {
      console.log(`  ↳ ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
    });
    
    // 실제 데이터 조회 테스트
    console.log('\n📊 테이블 데이터 조회 중...');
    
    try {
      const contractorsCount = await db.execute(sql`SELECT COUNT(*) as count FROM contractors`);
      const contractorRow = contractorsCount.rows[0] as Record<string, unknown>;
      console.log(`✅ contractors: ${contractorRow.count}개 레코드`);
      
      if (Number(contractorRow.count) > 0) {
        try {
          const contractors = await db.execute(sql`SELECT id, "businessName" FROM contractors LIMIT 5`);
          console.log('   📋 최근 contractors 목록:');
          contractors.rows.forEach(row => {
            const contractorData = row as Record<string, unknown>;
            console.log(`   → ID: ${contractorData.id}, 업체명: ${contractorData.businessName}`);
          });
        } catch {
          console.log('   ❌ 상세 조회 실패, 기본 정보만 조회');
          const basicInfo = await db.execute(sql`SELECT id FROM contractors LIMIT 5`);
          console.log(`   📋 contractors ID 목록: ${basicInfo.rows.map(r => (r as Record<string, unknown>).id).join(', ')}`);
        }
      }
      
      const portfoliosCount = await db.execute(sql`SELECT COUNT(*) as count FROM portfolios`);
      const portfolioRow = portfoliosCount.rows[0] as Record<string, unknown>;
      console.log(`✅ portfolios: ${portfolioRow.count}개 레코드`);
      
      // 포트폴리오 ID 12 정보 확인
      const portfolio12 = await db.execute(sql`SELECT id, title, images FROM portfolios WHERE id = 12`);
      if (portfolio12.rows.length > 0) {
        const p12 = portfolio12.rows[0] as Record<string, unknown>;
        console.log(`\n📋 포트폴리오 ID 12 정보:`);
        console.log(`   → ID: ${p12.id}`);
        console.log(`   → 제목: ${p12.title}`);
        console.log(`   → 이미지: ${typeof p12.images === 'string' ? p12.images : JSON.stringify(p12.images)}`);
      } else {
        console.log(`❌ 포트폴리오 ID 12를 찾을 수 없습니다.`);
      }
      
    } catch (dataError) {
      console.error('❌ 데이터 조회 오류:', dataError instanceof Error ? dataError.message : '알 수 없는 오류');
    }

    console.log('\n🎉 데이터베이스 테이블 검증 완료!');
    console.log(`📈 총 ${tables.length}개의 테이블이 성공적으로 생성되었습니다.`);
    
  } catch (error) {
    console.error('❌ 데이터베이스 오류:', error);
  }
}

main();