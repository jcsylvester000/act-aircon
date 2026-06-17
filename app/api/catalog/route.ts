import { prisma } from '@/lib/prisma';
import { ok, fail, toApp } from '@/lib/api';

export async function GET(req: Request) {
  try {
    const all = new URL(req.url).searchParams.get('all') === '1';
    const items = await prisma.serviceCatalogItem.findMany({
      where: all ? {} : { active: true },
      orderBy: all ? [{ active: 'desc' }, { name: 'asc' }] : { name: 'asc' },
    });
    return ok(toApp(items));
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to load catalog.', 500);
  }
}
