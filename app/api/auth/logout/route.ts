import { NextResponse } from 'next/server';
import { clearSession, sameOrigin } from '@/lib/supabase';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  await clearSession();
  return NextResponse.json({ ok: true });
}
