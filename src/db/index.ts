import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// Neon 연결 설정 - 프로덕션 환경에서 연결 안정성 향상
const sql = neon(process.env.DATABASE_URL!, {
  // 연결 풀링 및 재시도 설정
  fetchConnectionCache: true,
});

export const db = drizzle({ 
  client: sql, 
  schema,
  // 로깅 활성화 (프로덕션에서 쿼리 디버깅용)
  logger: process.env.NODE_ENV === 'development'
});