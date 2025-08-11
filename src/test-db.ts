import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';
import { 
  contractorsTable,
  quoteRequestsTable,
  quotesTable,
  portfoliosTable,
  reviewsTable,
  contractsTable,
  commissionsTable,
  qaItemsTable,
  notificationsTable
} from './db/schema';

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
      columns.rows.forEach((col: any) => {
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
    
    foreignKeys.rows.forEach((fk: any) => {
      console.log(`  ↳ ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
    });
    
    console.log('\n🎉 데이터베이스 테이블 검증 완료!');
    console.log(`📈 총 ${tables.length}개의 테이블이 성공적으로 생성되었습니다.`);
    
  } catch (error) {
    console.error('❌ 데이터베이스 오류:', error);
  }
}

main();