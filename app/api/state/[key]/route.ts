import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const sql = getDb();
  const rows = await sql`SELECT data FROM app_state WHERE key = ${key}` as {data: unknown}[];
  if (rows.length === 0) return NextResponse.json(null);
  return NextResponse.json(rows[0].data);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const sql = getDb();
  const data = await req.json();
  await sql`
    INSERT INTO app_state (key, data, updated_at)
    VALUES (${key}, ${JSON.stringify(data)}, NOW())
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
  return NextResponse.json({ ok: true });
}
