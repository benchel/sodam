import { Pool } from "pg";

// 개발 모드에서 핫 리로드 때마다 풀이 새로 생기는 걸 막기 위해 전역에 보관
const globalForDb = globalThis as unknown as { pool?: Pool };

// DB Connection Pool 설정
export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export type Chemical = {
  cas_num: string | null;
  en_name: string | null;
  kr_name: string | null;
};