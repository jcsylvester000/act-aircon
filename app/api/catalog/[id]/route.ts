// PATCH /api/catalog/[id] — admin edits a service catalog item (prices,
// reservation fee, description, quote flag, active). Session-gated by middleware
// (this path is not in the public allowlist). Numeric fields accept number | null.

import { prisma } from '@/lib/prisma';
import { ok, fail, toApp } from '@/lib/api';

const numOrNull = (v: unknown): number | null =>
  v === '' || v === null || v === undefined ? null : Number(v);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = (await req.json()) as Record<string, unknown>;
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name);
    if (body.description !== undefined) data.description = body.description ? String(body.description) : null;
    if (body.pricePerUnitSplit !== undefined) data.pricePerUnitSplit = numOrNull(body.pricePerUnitSplit);
    if (body.pricePerUnitWindow !== undefined) data.pricePerUnitWindow = numOrNull(body.pricePerUnitWindow);
    if (body.pricePerUnitCassette !== undefined) data.pricePerUnitCassette = numOrNull(body.pricePerUnitCassette);
    if (body.reservationFee !== undefined) data.reservationFee = numOrNull(body.reservationFee) ?? 0;
    if (body.requiresQuote !== undefined) data.requiresQuote = Boolean(body.requiresQuote);
    if (body.active !== undefined) data.active = Boolean(body.active);

    const item = await prisma.serviceCatalogItem.update({ where: { id }, data: data as never });
    return ok(toApp(item));
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to update catalog item.', 500);
  }
}
