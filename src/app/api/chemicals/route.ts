import { Chemical } from "@/types/chemical";
import { pool } from "@/utils/db/postgre-sql";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) return NextResponse.json([]);

  const { rows } = await pool.query<Chemical>(
    `SELECT cas_num, en_name, kr_name FROM chemical
      LIMIT $1`,
    [q]
  );
  return NextResponse.json(rows);
}