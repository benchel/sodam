import { Pool } from "pg";

// 개발 모드에서 핫 리로드 때마다 풀이 새로 생기는 걸 막기 위해 전역에 보관
const globalForDb = globalThis as unknown as { pool?: Pool };

// DB Connection Pool 설정
export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,                         // 동시에 열 수 있는 연결 최대 1개
    idleTimeoutMillis: 10_000,      // 10초 동안 안 쓰인 연결은 끊음
    connectionTimeoutMillis: 5_000, // 5초 안에 연결을 못 얻으면 에러
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;