'use client';

// ─── WORKFLOW PIPELINE BOARD (Aldyad flow) ────────────────────────────────────
// Staff-facing board that runs every job through its pipeline (B2C / B2B / Ideal).
// Each stage's status is derived from the app's own data and can be signed off,
// skipped, or reopened. Owners (Aldrin / Patrick / Assigned Tech) come straight
// from the flowchart. Stage 7 opens the structured Service Report.

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import type { Job } from '@/store';
import {
  jobStages, progress, canComplete, jobMode, ownerMatches,
  MODE_LABEL, STATUS_STYLE, WORKFLOW_MODES,
} from '@/lib/workflow';
import type { WorkflowMode, StageKey, StageView, DeriveCtx } from '@/lib/workflow';
import { Button, Badge, StatCard } from '@/components/ui';
import ServiceReportModal from './ServiceReportModal';

export default function WorkflowBoard() {
  const router = useRouter();
  const store = useStore();
  const { currentUser, authReady, jobs, serviceInvoices, billingStatements } = store;

  const [modeFilter, setModeFilter] = useState<'All' | WorkflowMode>('All');
  const [statusFilter, setStatusFilter] = useState<'active' | 'completed' | 'all'>('active');
  const [mineOnly, setMineOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<{ jobId: string; stage: StageKey } | null>(null);
  const [reportJob, setReportJob] = useState<Job | null>(null);

  useEffect(() => { void store.hydrate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!authReady) return;
    if (!currentUser || currentUser.role === 'client') router.push('/login');
  }, [authReady, currentUser, router]);

  const ctxFor = (job: Job): DeriveCtx => ({ job, serviceInvoices, billingStatements });

  const stats = useMemo(() => {
    const live = jobs.filter(j => j.status !== 'Cancelled');
    const active = live.filter(j => !progress(ctxFor(j)).isComplete);
    const completed = live.filter(j => progress(ctxFor(j)).isComplete);
    const mine = currentUser ? active.filter(j => { const c = progress(ctxFor(j)).current; return c ? ownerMatches(c.owner, currentUser.firstName) : false; }) : [];
    return { active: active.length, completed: completed.length, mine: mine.length };
  }, [jobs, serviceInvoices, billingStatements, currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleJobs = useMemo(() => {
    let list = jobs.filter(j => j.status !== 'Cancelled');
    if (modeFilter !== 'All') list = list.filter(j => jobMode(j) === modeFilter);
    if (statusFilter === 'active') list = list.filter(j => !progress(ctxFor(j)).isComplete);
    else if (statusFilter === 'completed') list = list.filter(j => progress(ctxFor(j)).isComplete);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(j => (j.clientName || '').toLowerCase().includes(q) || j.id.toLowerCase().includes(q));
    }
    if (mineOnly && currentUser) {
      list = list.filter(j => { const c = progress(ctxFor(j)).current; return c ? ownerMatches(c.owner, currentUser.firstName) : false; });
    }
    return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [jobs, serviceInvoices, billingStatements, modeFilter, statusFilter, search, mineOnly, currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!authReady || !currentUser || currentUser.role === 'client') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--slate)' }}>
        <span style={{ width: 22, height: 22, border: '2px solid var(--polar)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 20px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--ink)', lineHeight: 1.1 }}>Workflow Pipeline</h1>
        <p style={{ color: 'var(--slate)', fontSize: 14, marginTop: 6, maxWidth: 720 }}>
          Every booking moves through its pipeline — B2C, B2B, or the full Ideal flow. Stages tick off automatically as work happens; sign off the manual steps and file the service report here.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14, marginBottom: 22 }}>
        <StatCard label="Active pipelines" value={stats.active} accent="var(--polar)" icon={<span>🔧</span>} />
        <StatCard label="Awaiting my action" value={stats.mine} accent="var(--ember)" icon={<span>👤</span>} sub={`Signed in as ${currentUser.firstName}`} />
        <StatCard label="Completed" value={stats.completed} accent="var(--verified)" icon={<span>✓</span>} />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 18 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search client or job ID…"
          style={{ flex: '1 1 220px', minWidth: 180, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none' }}
        />
        <Pills value={modeFilter} onChange={v => setModeFilter(v as 'All' | WorkflowMode)} options={['All', ...WORKFLOW_MODES]} />
        <Pills value={statusFilter} onChange={v => setStatusFilter(v as 'active' | 'completed' | 'all')} options={['active', 'completed', 'all']} labels={{ active: 'Active', completed: 'Completed', all: 'All' }} />
        <button
          onClick={() => setMineOnly(m => !m)}
          style={{ padding: '8px 14px', borderRadius: 99, fontSize: 13, fontWeight: 700, cursor: 'pointer', border: `1.5px solid ${mineOnly ? 'var(--ember)' : 'var(--border)'}`, background: mineOnly ? 'var(--ember)' : 'white', color: mineOnly ? 'white' : 'var(--slate)' }}
        >
          My stages
        </button>
      </div>

      {/* Job pipelines */}
      {visibleJobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--slate)', background: 'var(--white)', border: '1px dashed var(--border)', borderRadius: 16 }}>
          No jobs match these filters yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {visibleJobs.map(job => (
            <JobPipeline
              key={job.id}
              job={job}
              views={jobStages(ctxFor(job))}
              prog={progress(ctxFor(job))}
              ctx={ctxFor(job)}
              currentUserFirst={currentUser.firstName}
              selectedStage={selected?.jobId === job.id ? selected.stage : null}
              onSelectStage={(stage) => setSelected(selected?.jobId === job.id && selected.stage === stage ? null : { jobId: job.id, stage })}
              onChangeMode={(m) => store.setWorkflowMode(job.id, m)}
              onComplete={(k) => store.completeStage(job.id, k)}
              onSkip={(k) => store.skipStage(job.id, k)}
              onReopen={(k) => store.reopenStage(job.id, k)}
              onOpenReport={() => setReportJob(job)}
              onRequestFeedback={() => store.requestFeedback(job.id)}
              onLogRetention={() => store.logRetention(job.id)}
            />
          ))}
        </div>
      )}

      <ServiceReportModal
        job={reportJob}
        open={!!reportJob}
        onClose={() => setReportJob(null)}
        onSave={(data) => { if (reportJob) store.saveServiceReport(reportJob.id, data); }}
      />
    </div>
  );
}

// ─── Pills (segmented filter) ────────────────────────────────────────────────
function Pills({ value, onChange, options, labels }: { value: string; onChange: (v: string) => void; options: string[]; labels?: Record<string, string> }) {
  return (
    <div style={{ display: 'inline-flex', background: 'var(--snow)', border: '1px solid var(--border)', borderRadius: 99, padding: 3, gap: 2 }}>
      {options.map(o => (
        <button
          key={o}
          onClick={() => onChange(o)}
          style={{ padding: '6px 13px', borderRadius: 99, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', border: 'none', background: value === o ? 'var(--polar)' : 'transparent', color: value === o ? 'white' : 'var(--slate)', transition: 'all 0.15s' }}
        >
          {labels?.[o] ?? (o.length <= 3 ? o : o[0].toUpperCase() + o.slice(1))}
        </button>
      ))}
    </div>
  );
}

// ─── One job's pipeline row ──────────────────────────────────────────────────
interface PipelineProps {
  job: Job;
  views: StageView[];
  prog: ReturnType<typeof progress>;
  ctx: DeriveCtx;
  currentUserFirst: string;
  selectedStage: StageKey | null;
  onSelectStage: (k: StageKey) => void;
  onChangeMode: (m: WorkflowMode) => void;
  onComplete: (k: StageKey) => void;
  onSkip: (k: StageKey) => void;
  onReopen: (k: StageKey) => void;
  onOpenReport: () => void;
  onRequestFeedback: () => void;
  onLogRetention: () => void;
}

function JobPipeline(p: PipelineProps) {
  const { job, views, prog, ctx } = p;
  const mode = jobMode(job);
  const selView = p.selectedStage ? views.find(v => v.def.key === p.selectedStage) : null;

  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 16, padding: 18, boxShadow: 'var(--shadow-xs)' }}>
      {/* Header row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, color: 'var(--ink)', fontSize: 15 }}>{job.clientName || 'Client'}</span>
            <Badge label={job.status} size="xs" />
            <span style={{ fontSize: 12, color: 'var(--slate)', fontFamily: 'var(--font-mono)' }}>{job.id}</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--slate)', marginTop: 3 }}>
            {job.serviceType} · {job.acType} · {job.numberOfUnits} unit{job.numberOfUnits > 1 ? 's' : ''} · {job.city}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* progress */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'var(--slate)', fontWeight: 700 }}>{prog.done}/{prog.total} stages</div>
            <div style={{ width: 120, height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden', marginTop: 4 }}>
              <div style={{ height: '100%', width: `${prog.pct}%`, background: prog.isComplete ? 'var(--verified)' : 'var(--polar)', borderRadius: 99, transition: 'width 0.4s' }} />
            </div>
          </div>
          {/* mode selector */}
          <select
            value={mode}
            onChange={e => p.onChangeMode(e.target.value as WorkflowMode)}
            title="Workflow variant"
            style={{ padding: '7px 10px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 12.5, fontWeight: 700, color: 'var(--ink)', background: 'white', cursor: 'pointer', outline: 'none' }}
          >
            {WORKFLOW_MODES.map(m => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}
          </select>
        </div>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6 }}>
        {views.map((v, i) => {
          const isCurrent = prog.current?.key === v.def.key;
          const isSel = p.selectedStage === v.def.key;
          const st = STATUS_STYLE[v.status];
          const mineHere = ownerMatches(v.def.owner, p.currentUserFirst);
          return (
            <button
              key={v.def.key}
              onClick={() => p.onSelectStage(v.def.key)}
              title={v.def.label}
              style={{
                flex: '1 0 92px', minWidth: 92, textAlign: 'left', cursor: 'pointer',
                border: isSel ? '2px solid var(--polar)' : isCurrent ? '2px solid var(--ember)' : '1px solid var(--border)',
                background: st.bg, borderRadius: 10, padding: '8px 9px', position: 'relative',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', background: st.color, color: 'white', fontSize: 10, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  {v.status === 'done' ? '✓' : v.status === 'skipped' ? '–' : v.def.order}
                </span>
                {mineHere && <span title="Your step" style={{ fontSize: 9, fontWeight: 800, color: 'var(--ember)' }}>●</span>}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: st.color, marginTop: 5, lineHeight: 1.2 }}>{v.def.short}</div>
              <div style={{ fontSize: 9.5, color: st.color, opacity: 0.8, marginTop: 2 }}>{v.def.owner}{v.optional ? ' · opt' : ''}</div>
            </button>
          );
        })}
      </div>

      {/* Action panel for the selected stage */}
      {selView && (
        <StageActions
          job={job}
          view={selView}
          ctx={ctx}
          onComplete={() => p.onComplete(selView.def.key)}
          onSkip={() => p.onSkip(selView.def.key)}
          onReopen={() => p.onReopen(selView.def.key)}
          onOpenReport={p.onOpenReport}
          onRequestFeedback={p.onRequestFeedback}
          onLogRetention={p.onLogRetention}
        />
      )}
    </div>
  );
}

// ─── Action panel for a single selected stage ────────────────────────────────
function StageActions({ job, view, ctx, onComplete, onSkip, onReopen, onOpenReport, onRequestFeedback, onLogRetention }: {
  job: Job; view: StageView; ctx: DeriveCtx;
  onComplete: () => void; onSkip: () => void; onReopen: () => void;
  onOpenReport: () => void; onRequestFeedback: () => void; onLogRetention: () => void;
}) {
  const { def, status, optional, record } = view;
  const gate = canComplete(def.key, ctx);
  const manualDone = job.workflowStages?.[def.key]?.status === 'done' || job.workflowStages?.[def.key]?.status === 'skipped';
  const fmt = (iso?: string) => iso ? new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

  return (
    <div style={{ marginTop: 14, padding: 16, background: 'var(--snow)', border: '1px solid var(--border)', borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong style={{ color: 'var(--ink)', fontSize: 14 }}>{def.order}. {def.label}</strong>
            <Badge label={STATUS_STYLE[status].label} size="xs" />
            {optional && <span style={{ fontSize: 11, color: 'var(--slate)', fontWeight: 700 }}>optional</span>}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--slate)', marginTop: 4, maxWidth: 560 }}>{def.description}</div>
          <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 6 }}>Owner: <strong style={{ color: 'var(--ink)' }}>{def.owner}</strong></div>
          {record?.note && <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 4, fontStyle: 'italic' }}>“{record.note}”</div>}
          {record?.completedBy && (status === 'done' || status === 'skipped') && (
            <div style={{ fontSize: 11.5, color: 'var(--slate)', marginTop: 4 }}>
              {status === 'skipped' ? 'Skipped' : 'Signed off'} by {record.completedBy} · {fmt(record.completedAt)}
            </div>
          )}
        </div>
      </div>

      {/* Stage-specific quick actions */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {def.key === 'service_report' && (
          <Button variant="secondary" size="sm" onClick={onOpenReport} icon={<span>📝</span>}>
            {job.serviceReport?.workPerformed ? 'View / edit report' : 'Fill service report'}
          </Button>
        )}
        {def.key === 'customer_feedback' && status !== 'done' && (
          <Button variant="secondary" size="sm" onClick={onRequestFeedback} icon={<span>⭐</span>}>Send feedback request</Button>
        )}
        {def.key === 'client_retention' && status !== 'done' && (
          <Button variant="secondary" size="sm" onClick={onLogRetention} icon={<span>🔁</span>}>Log after-sales follow-up</Button>
        )}

        {/* Generic complete / skip / reopen */}
        {status === 'done' || status === 'skipped' ? (
          manualDone ? (
            <Button variant="ghost" size="sm" onClick={onReopen}>Reopen</Button>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--verified)', fontWeight: 700, alignSelf: 'center' }}>✓ Auto-completed from activity</span>
          )
        ) : (
          <>
            <Button variant="success" size="sm" onClick={onComplete} disabled={!gate.ok} title={gate.ok ? '' : `Finish "${gate.blockedBy?.label}" first`}>
              Mark complete
            </Button>
            {optional && <Button variant="ghost" size="sm" onClick={onSkip}>Skip</Button>}
            {!gate.ok && <span style={{ fontSize: 11.5, color: 'var(--caution)', alignSelf: 'center' }}>Finish “{gate.blockedBy?.label}” first</span>}
          </>
        )}
      </div>

      {/* Hint linking to where the underlying work is done */}
      {DEEP_HINT[def.key] && status !== 'done' && status !== 'skipped' && (
        <div style={{ fontSize: 11.5, color: 'var(--slate)', marginTop: 10 }}>{DEEP_HINT[def.key]}</div>
      )}
    </div>
  );
}

const DEEP_HINT: Partial<Record<StageKey, string>> = {
  quotation: 'Tip: create the service invoice in the dashboard — this stage ticks off automatically once it’s sent.',
  client_approval: 'Auto-completes when the client accepts the quote or the job is confirmed.',
  scheduling: 'Auto-completes when the job is confirmed/scheduled with a date and time slot.',
  assign_technician: 'Auto-completes once a technician is assigned to the job.',
  perform_service: 'Auto-completes when the job is marked Completed.',
  billing: 'Auto-completes when a billing statement is sent to the client.',
  payment_collection: 'Auto-completes when payment is recorded as fully paid.',
  customer_feedback: 'Auto-completes once the client submits a rating.',
};
