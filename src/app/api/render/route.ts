/**
 * HYPERREEL — POST /api/render: the studio's render desk.
 *
 * Validates + sanitizes the director's name, derives a deterministic cut
 * sheet from /shared/theatre/landing.json (same timings the client plays),
 * records the render in the ledger, and returns the sheet.
 * GET /api/render: studio stats (render count + recent directors).
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { choreography, timedScenes, totalVideoFrames, videoDurationSeconds } from '@/shared/choreography';
import type { CutSheet } from '@/shared/cutSheet';

const renderRequest = z.object({
  name: z
    .string({ error: 'Name is required.' })
    .min(1, 'Name is required — the cut needs a director.')
    .max(24, 'Keep it under 24 characters — title cards have limits.'),
});

/** FNV-1a 32-bit — deterministic content hash for render ids + checksums. */
function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function sanitizeName(raw: string): string {
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
}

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

  const director = sanitizeName(parsed.data.name);
  if (!director) {
    return NextResponse.json({ error: 'Name is required — the cut needs a director.' }, { status: 400 });
  }

  const v = choreography.video;
  const renderId = fnv1a(`${director.toUpperCase()}::v${choreography.version}::${totalVideoFrames}`);
  const checksum = fnv1a(
    `${renderId}::${timedScenes.map((s) => `${s.id}${s.from}${s.durationInFrames}`).join('|')}`,
  );

  let renderCount: number | undefined;
  try {
    await db.renderCut.create({
      data: {
        directorName: director.slice(0, 48),
        renderId,
        totalFrames: totalVideoFrames,
      },
    });
    renderCount = await db.renderCut.count();
  } catch {
    // The ledger is a studio convenience, never a blocker — the cut ships.
  }

  const sheet: CutSheet = {
    director,
    renderId,
    fps: v.fps,
    totalFrames: totalVideoFrames,
    durationSeconds: videoDurationSeconds,
    width: v.width,
    height: v.height,
    scenes: timedScenes.map((s) => ({
      id: s.id,
      label: s.label,
      from: s.from,
      durationInFrames: s.durationInFrames,
    })),
    checksum,
    choreographyVersion: choreography.version,
    generatedAt: new Date().toISOString(),
    ...(renderCount !== undefined ? { renderCount } : {}),
  };

  return NextResponse.json(sheet);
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
