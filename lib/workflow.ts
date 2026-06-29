// ─── ALDYAD WORKFLOW ENGINE ───────────────────────────────────────────────────
// Single source of truth for the three operating pipelines in the Aldyad
// flowchart: the IDEAL 12-step master flow, and its B2C (7-step) and B2B
// (11-step) variants. Every job runs in one mode; the board renders only that
// mode's stages. Per-stage owners (Aldrin / Patrick / Assigned Tech) mirror the
// flowchart exactly. Stage status is DERIVED from the data the rest of the app
// already produces (quotes, assignments, billing, payment, reviews) and can be
// manually completed/skipped for steps that have no automatic backing signal.

import type { Job, ServiceInvoice, BillingStatement } from '@/store';

// ─── TYPES ────────────────────────────────────────────────────────────────────
export type WorkflowMode = 'B2C' | 'B2B' | 'Ideal';
export type StageStatus = 'pending' | 'in_progress' | 'done' | 'skipped';
export type StageOwner = 'Aldrin' | 'Patrick' | 'Aldrin & Patrick' | 'Assigned Tech';

export type StageKey =
  | 'client_acquisition'
  | 'quotation'
  | 'client_approval'
  | 'scheduling'
  | 'assign_technician'
  | 'perform_service'
  | 'service_report'
  | 'billing'
  | 'payment_collection'
  | 'customer_feedback'
  | 'record_keeping'
  | 'client_retention';

export interface StageDef {
  key: StageKey;
  order: number; // 1..12 in the ideal ordering
  label: string;
  short: string;
  owner: StageOwner;
  inB2C: boolean;
  inB2B: boolean;
  optionalB2C?: boolean; // "chosen clients only"
  optionalB2B?: boolean; // "if client requires" / "some of the clients"
  description: string;
}

// Manual sign-off persisted on the job (overrides/augments the derived status).
export interface StageRecord {
  status?: StageStatus; // 'done' | 'skipped'
  completedAt?: string;
  completedBy?: string; // user name
  note?: string;
}
export type WorkflowStages = Partial<Record<StageKey, StageRecord>>;

// Structured Service Report document (stage 7).
export interface ServiceReportData {
  workPerformed: string;
  findings?: string;
  partsUsed?: string;
  recommendations?: string;
  technicianName?: string;
  unitsServiced?: number;
  preparedBy?: string;
  completedAt?: string;
}

// ─── STAGE DEFINITIONS (the flowchart, as data) ───────────────────────────────
export const STAGES: StageDef[] = [
  { key: 'client_acquisition', order: 1, label: 'Client Acquisition', short: 'Acquisition', owner: 'Aldrin', inB2C: true, inB2B: true, description: 'Lead captured via personal selling, referrals, or the Facebook page.' },
  { key: 'quotation', order: 2, label: 'Quotation', short: 'Quotation', owner: 'Patrick', inB2C: true, inB2B: true, optionalB2C: true, description: 'Prepare and send the price quote / service invoice to the client.' },
  { key: 'client_approval', order: 3, label: 'Client Approval', short: 'Approval', owner: 'Aldrin', inB2C: true, inB2B: true, description: 'Client reviews the quote and approves the booking.' },
  { key: 'scheduling', order: 4, label: 'Scheduling', short: 'Scheduling', owner: 'Aldrin', inB2C: true, inB2B: true, description: 'Confirm the service date and time slot with the client.' },
  { key: 'assign_technician', order: 5, label: 'Assigning of Technician', short: 'Assign Tech', owner: 'Aldrin & Patrick', inB2C: true, inB2B: true, description: 'Assign an available technician who covers the service area.' },
  { key: 'perform_service', order: 6, label: 'Perform Service', short: 'Service', owner: 'Assigned Tech', inB2C: true, inB2B: true, description: 'The assigned technician performs the aircon service on-site.' },
  { key: 'service_report', order: 7, label: 'Service Report & Documentation', short: 'Report', owner: 'Patrick', inB2C: false, inB2B: true, optionalB2B: true, description: 'Document work performed, findings, parts, and recommendations.' },
  { key: 'billing', order: 8, label: 'Billing', short: 'Billing', owner: 'Patrick', inB2C: false, inB2B: true, optionalB2B: true, description: 'Issue the billing statement for the completed work.' },
  { key: 'payment_collection', order: 9, label: 'Payment Collection', short: 'Payment', owner: 'Aldrin & Patrick', inB2C: true, inB2B: true, description: 'Collect the balance via GCash, bank transfer, or cash.' },
  { key: 'customer_feedback', order: 10, label: 'Customer Feedback', short: 'Feedback', owner: 'Aldrin', inB2C: false, inB2B: false, description: 'Request and record the client’s rating and feedback.' },
  { key: 'record_keeping', order: 11, label: 'Record Keeping', short: 'Records', owner: 'Patrick', inB2C: false, inB2B: true, optionalB2B: true, description: 'File the completed job into the permanent service history.' },
  { key: 'client_retention', order: 12, label: 'Client Retention / After Sales', short: 'Retention', owner: 'Aldrin', inB2C: false, inB2B: true, optionalB2B: true, description: 'Schedule the next-due follow-up and after-sales touchpoint.' },
];

export const STAGE_BY_KEY: Record<StageKey, StageDef> = Object.fromEntries(
  STAGES.map(s => [s.key, s]),
) as Record<StageKey, StageDef>;

export const WORKFLOW_MODES: WorkflowMode[] = ['B2C', 'B2B', 'Ideal'];

// ─── MODE HELPERS ─────────────────────────────────────────────────────────────
/** Residential clients default to the B2C variant; Commercial to B2B. */
export function defaultMode(clientType?: string | null): WorkflowMode {
  return clientType === 'Commercial' ? 'B2B' : 'B2C';
}

export function jobMode(job: Pick<Job, 'workflowMode'>): WorkflowMode {
  return job.workflowMode ?? 'B2C';
}

/** The ordered list of stages a given mode runs through. */
export function stagesForMode(mode: WorkflowMode): StageDef[] {
  const list = mode === 'Ideal'
    ? STAGES
    : STAGES.filter(s => (mode === 'B2C' ? s.inB2C : s.inB2B));
  return [...list].sort((a, b) => a.order - b.order);
}

export function isOptional(s: StageDef, mode: WorkflowMode): boolean {
  if (mode === 'Ideal') return false;
  return mode === 'B2C' ? !!s.optionalB2C : !!s.optionalB2B;
}

// ─── STATUS DERIVATION ────────────────────────────────────────────────────────
export interface DeriveCtx {
  job: Job;
  serviceInvoices: ServiceInvoice[];
  billingStatements: BillingStatement[];
}

const APPROVED_STATES = ['Confirmed', 'Scheduled', 'Active', 'Completed'];

/** Stage status implied by the rest of the app's data (no manual override). */
export function deriveStatus(key: StageKey, ctx: DeriveCtx): StageStatus {
  const { job } = ctx;
  const inv = ctx.serviceInvoices.filter(i => i.jobId === job.id);
  const bills = ctx.billingStatements.filter(b => b.jobId === job.id);

  switch (key) {
    case 'client_acquisition':
      return 'done'; // the job exists ⇒ the lead was acquired

    case 'quotation':
      if (inv.some(i => i.status !== 'Draft')) return 'done';
      if (inv.some(i => i.status === 'Draft')) return 'in_progress';
      return 'pending';

    case 'client_approval':
      if (inv.some(i => i.status === 'Accepted') || APPROVED_STATES.includes(job.status)) return 'done';
      if (inv.some(i => i.status === 'Sent' || i.status === 'Viewed by Client')) return 'in_progress';
      return 'pending';

    case 'scheduling':
      if (['Scheduled', 'Active', 'Completed'].includes(job.status)) return 'done';
      if (job.status === 'Confirmed') return 'in_progress';
      return 'pending';

    case 'assign_technician':
      return job.technicianId ? 'done' : 'pending';

    case 'perform_service':
      if (job.status === 'Completed') return 'done';
      if (job.status === 'Active') return 'in_progress';
      return 'pending';

    case 'service_report':
      if (job.serviceReport && job.serviceReport.workPerformed) return 'done';
      if (job.techFieldNotes) return 'in_progress';
      return 'pending';

    case 'billing':
      if (bills.some(b => ['Sent to Client', 'Paid', 'Overdue'].includes(b.status))) return 'done';
      if (bills.some(b => ['Draft', 'Submitted to Admin', 'Admin Approved'].includes(b.status))) return 'in_progress';
      return 'pending';

    case 'payment_collection':
      if (job.paymentStatus === 'Fully paid' || bills.some(b => b.status === 'Paid')) return 'done';
      if (job.paymentStatus === 'Awaiting Confirmation') return 'in_progress';
      return 'pending';

    case 'customer_feedback':
      return job.rating && job.rating > 0 ? 'done' : 'pending';

    case 'record_keeping':
      return job.status === 'Completed' ? 'in_progress' : 'pending';

    case 'client_retention':
      return job.status === 'Completed' && job.nextDueDate ? 'in_progress' : 'pending';

    default:
      return 'pending';
  }
}

/** Manual sign-off wins; otherwise fall back to the derived status. */
export function effectiveStatus(key: StageKey, ctx: DeriveCtx): StageStatus {
  const manual = ctx.job.workflowStages?.[key];
  if (manual?.status === 'done') return 'done';
  if (manual?.status === 'skipped') return 'skipped';
  return deriveStatus(key, ctx);
}

const isResolved = (s: StageStatus) => s === 'done' || s === 'skipped';

export interface StageView {
  def: StageDef;
  status: StageStatus;
  optional: boolean;
  record?: StageRecord;
}

/** Every stage for the job's mode, with effective status + optional flag. */
export function jobStages(ctx: DeriveCtx): StageView[] {
  const mode = jobMode(ctx.job);
  return stagesForMode(mode).map(def => ({
    def,
    status: effectiveStatus(def.key, ctx),
    optional: isOptional(def, mode),
    record: ctx.job.workflowStages?.[def.key],
  }));
}

export interface ProgressInfo {
  done: number;
  total: number;
  pct: number;
  current?: StageDef;
  isComplete: boolean;
}

export function progress(ctx: DeriveCtx): ProgressInfo {
  const views = jobStages(ctx);
  const total = views.length;
  const done = views.filter(v => isResolved(v.status)).length;
  const current = views.find(v => !isResolved(v.status))?.def;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0, current, isComplete: !current };
}

/**
 * Gating: a stage may be completed only once every earlier REQUIRED stage in the
 * same mode is resolved (done or skipped). Keeps the pipeline in order.
 */
export function canComplete(key: StageKey, ctx: DeriveCtx): { ok: boolean; blockedBy?: StageDef } {
  const mode = jobMode(ctx.job);
  const list = stagesForMode(mode);
  const idx = list.findIndex(s => s.key === key);
  if (idx < 0) return { ok: false };
  for (let i = 0; i < idx; i++) {
    const s = list[i];
    if (isOptional(s, mode)) continue;
    if (!isResolved(effectiveStatus(s.key, ctx))) return { ok: false, blockedBy: s };
  }
  return { ok: true };
}

// ─── OWNER ROUTING ────────────────────────────────────────────────────────────
/** Does this stage's owner correspond to the signed-in staff member? */
export function ownerMatches(owner: StageOwner, firstName?: string | null): boolean {
  if (!firstName) return false;
  if (owner === 'Assigned Tech') return false;
  return owner.toLowerCase().includes(firstName.trim().toLowerCase());
}

// ─── DISPLAY ──────────────────────────────────────────────────────────────────
export const STATUS_STYLE: Record<StageStatus, { bg: string; color: string; label: string }> = {
  pending: { bg: '#F3F4F6', color: '#6B7280', label: 'Pending' },
  in_progress: { bg: '#FEF3C7', color: '#92400E', label: 'In progress' },
  done: { bg: '#D1FAE5', color: '#065F46', label: 'Done' },
  skipped: { bg: '#E5E7EB', color: '#6B7280', label: 'Skipped' },
};

export const MODE_LABEL: Record<WorkflowMode, string> = {
  B2C: 'B2C (7 steps)',
  B2B: 'B2B (11 steps)',
  Ideal: 'Ideal (12 steps)',
};
