// ─── DUE-FOR-CLEANING REMINDER JOB ────────────────────────────────────────────
// POST /api/reminders/run — scans clients whose nextDueDate is within the next
// LEAD_DAYS (or already past) and:
//   1) opens a Follow-up (if none is already open for that client),
//   2) updates the client's follow-up status (Due soon / Overdue),
//   3) sends ONE in-app notification to the client (rate-limited so we don't
//      nag), plus an FYI notification to the admin.
// Idempotent — safe to run daily. Authorised via the x-cron-key header
// (see middleware) or an authenticated admin session.

import { prisma } from '@/lib/prisma';
import { ok, fail } from '@/lib/api';

const LEAD_DAYS = 7;           // remind when due within the next 7 days
const RESEND_AFTER_DAYS = 21;  // never re-notify the same client more often than this
const MARKER = '🔔 Cleaning due';

export async function POST() {
  try {
    const now = new Date();
    const horizon = new Date(now.getTime() + LEAD_DAYS * 86_400_000);
    const resendCutoff = new Date(now.getTime() - RESEND_AFTER_DAYS * 86_400_000);

    const dueClients = await prisma.client.findMany({
      where: { role: 'client', nextDueDate: { lte: horizon } },
    });

    const admin = await prisma.client.findFirst({ where: { role: 'admin' } });
    let notified = 0;
    let followUpsCreated = 0;

    for (const c of dueClients) {
      if (!c.nextDueDate || c.followUpStatus === 'Converted') continue;
      const overdue = c.nextDueDate < now;
      const dateStr = c.nextDueDate.toISOString().split('T')[0];

      // 1) Follow-up — only if there isn't already an open one
      const openFollowUp = await prisma.followUp.findFirst({ where: { clientId: c.id, status: 'Due' } });
      if (!openFollowUp) {
        await prisma.followUp.create({
          data: { clientId: c.id, dueDate: c.nextDueDate, status: 'Due', channel: 'auto', note: 'Auto-generated: client due for cleaning.' },
        });
        followUpsCreated++;
      }

      // 2) Client follow-up status
      await prisma.client.update({ where: { id: c.id }, data: { followUpStatus: overdue ? 'Overdue' : 'DueSoon' } });

      // 3) In-app notification (rate-limited)
      const recent = await prisma.notification.findFirst({
        where: { userId: c.id, message: { startsWith: MARKER }, createdAt: { gte: resendCutoff } },
      });
      if (!recent) {
        await prisma.notification.create({
          data: {
            userId: c.id,
            type: overdue ? 'warning' : 'info',
            message: `${MARKER}: Your aircon is ${overdue ? 'overdue' : 'due'} for cleaning (${dateStr}). Book now to keep it running cool and efficient.`,
          },
        });
        notified++;
        if (admin) {
          await prisma.notification.create({
            data: { userId: admin.id, type: 'info', message: `Reminder sent: ${c.firstName} ${c.lastName} is ${overdue ? 'overdue' : 'due'} for cleaning (${dateStr}).` },
          });
        }
      }
    }

    return ok({ scanned: dueClients.length, notified, followUpsCreated });
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Reminder job failed.', 500);
  }
}
