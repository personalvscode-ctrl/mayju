import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const rows = await sql`SELECT data FROM app_state WHERE key = ${key}`;
  if (rows.length === 0) return NextResponse.json(null);
  return NextResponse.json(rows[0].data);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const data = await req.json();
  await sql`
    INSERT INTO app_state (key, data, updated_at)
    VALUES (${key}, ${JSON.stringify(data)}, NOW())
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
  return NextResponse.json({ ok: true });
}
