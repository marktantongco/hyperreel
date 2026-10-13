/**
 * HYPERREEL — POST /api/render: the studio's render desk.
 *
 * Validates + sanitizes the director's name, derives the deterministic cut
 * sheet via the shared buildCutSheet() (same function the client falls back
 * to on static deploys), records the render in the ledger, and returns the
 * sheet. GET /api/render: studio stats (render count + recent directors).
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { buildCutSheet, sanitizeDirectorName } from '@/shared/cutSheet';

const renderRequest = z.object({
  name: z
    .string({ error: 'Name is required.' })
    .min(1, 'Name is required — the cut needs a director.')
    .max(24, 'Keep it under 24 characters — title cards have limits.'),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const parsed = renderRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid name.' },
      { status: 400 },
    );
  }

  const director = sanitizeDirectorName(parsed.data.name);
  if (!director) {
    return NextResponse.json({ error: 'Name is required — the cut needs a director.' }, { status: 400 });
  }

  const sheet = buildCutSheet(director);

  try {
    await db.renderCut.create({
      data: {
        directorName: director.slice(0, 48),
        renderId: sheet.renderId,
        totalFrames: sheet.totalFrames,
      },
    });
    const renderCount = await db.renderCut.count();
    return NextResponse.json({ ...sheet, renderCount });
  } catch {
    // The ledger is a studio convenience, never a blocker — the cut ships.
    return NextResponse.json(sheet);
  }
}

export async function GET() {
  try {
    const count = await db.renderCut.count();
    const recent = await db.renderCut.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: { directorName: true },
    });
    return NextResponse.json({
      count,
      recent: recent.map((r) => r.directorName.toUpperCase()),
    });
  } catch {
    return NextResponse.json({ count: 0, recent: [] });
  }
}
