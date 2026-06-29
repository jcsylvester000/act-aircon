'use client';

// ─── SERVICE REPORT (Aldyad workflow · stage 7) ───────────────────────────────
// Structured documentation of the work performed on-site. Saved onto the job and
// printable as a one-page report the client can keep.

import React, { useState } from 'react';
import { Modal, Button, Input, Textarea } from '@/components/ui';
import type { Job } from '@/store';
import type { ServiceReportData } from '@/lib/workflow';

interface Props {
  job: Job | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: ServiceReportData) => void;
}

const ServiceReportModal: React.FC<Props> = ({ job, open, onClose, onSave }) => {
  const existing = job?.serviceReport;
  const [workPerformed, setWorkPerformed] = useState('');
  const [findings, setFindings] = useState('');
  const [partsUsed, setPartsUsed] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [unitsServiced, setUnitsServiced] = useState('1');
  const [error, setError] = useState('');

  // Re-seed fields whenever a different job opens.
  React.useEffect(() => {
    if (!open || !job) return;
    setWorkPerformed(existing?.workPerformed ?? '');
    setFindings(existing?.findings ?? '');
    setPartsUsed(existing?.partsUsed ?? '');
    setRecommendations(existing?.recommendations ?? '');
    setTechnicianName(existing?.technicianName ?? job.technicianName ?? '');
    setUnitsServiced(String(existing?.unitsServiced ?? job.numberOfUnits ?? 1));
    setError('');
  }, [open, job, existing]);

  if (!job) return null;

  const build = (): ServiceReportData => ({
    workPerformed: workPerformed.trim(),
    findings: findings.trim() || undefined,
    partsUsed: partsUsed.trim() || undefined,
    recommendations: recommendations.trim() || undefined,
    technicianName: technicianName.trim() || undefined,
    unitsServiced: Number(unitsServiced) || job.numberOfUnits,
  });

  const handleSave = () => {
    if (!workPerformed.trim()) { setError('Please describe the work performed.'); return; }
    onSave(build());
    onClose();
  };

  const handlePrint = () => {
    const r = build();
    const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const row = (label: string, val?: string | number) =>
      val ? `<tr><td class="l">${label}</td><td class="v">${String(val)}</td></tr>` : '';
    const block = (label: string, val?: string) =>
      val ? `<div class="block"><h3>${label}</h3><p>${val.replace(/\n/g, '<br/>')}</p></div>` : '';
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Service Report — ${job.id}</title>
      <style>
        *{box-sizing:border-box} body{font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#0f2a3a;margin:0;padding:40px;}
        .hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1BA87E;padding-bottom:16px;margin-bottom:24px}
        .hd h1{margin:0;font-size:22px;color:#062A3D} .hd .sub{color:#5A7080;font-size:13px;margin-top:4px}
        .hd .doc{text-align:right} .hd .doc b{font-size:16px;color:#1BA87E;display:block} .hd .doc span{font-size:12px;color:#5A7080}
        table{width:100%;border-collapse:collapse;margin-bottom:20px} td{padding:7px 0;font-size:13px;vertical-align:top}
        td.l{color:#5A7080;width:170px;font-weight:600} td.v{color:#0f2a3a}
        .block{margin-bottom:18px} .block h3{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#5A7080;margin:0 0 6px;border-bottom:1px solid #e5e7eb;padding-bottom:4px}
        .block p{margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap}
        .sign{display:flex;gap:40px;margin-top:48px} .sign div{flex:1;border-top:1px solid #0f2a3a;padding-top:6px;font-size:12px;color:#5A7080;text-align:center}
        .ft{margin-top:36px;font-size:11px;color:#9aa7b1;text-align:center}
      </style></head><body>
      <div class="hd">
        <div><h1>ACT — Aircon Cleaning &amp; Technician</h1><div class="sub">Reliable, accredited aircon service · Metro South</div></div>
        <div class="doc"><b>SERVICE REPORT</b><span>${job.id}</span><br/><span>${today}</span></div>
      </div>
      <table>
        ${row('Client', job.clientName)}
        ${row('Service', `${job.serviceType} — ${job.acType}`)}
        ${row('Units serviced', r.unitsServiced)}
        ${row('Service address', [job.serviceAddress, job.city].filter(Boolean).join(', '))}
        ${row('Technician', r.technicianName)}
        ${row('Service date', job.preferredDate)}
      </table>
      ${block('Work Performed', r.workPerformed)}
      ${block('Findings / Diagnosis', r.findings)}
      ${block('Parts Used / Materials', r.partsUsed)}
      ${block('Recommendations', r.recommendations)}
      <div class="sign"><div>Technician Signature</div><div>Client Signature (Conforme)</div></div>
      <div class="ft">This report documents the service performed by ACT. Please keep it for your records and for warranty reference.</div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=820,height=900');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 350);
  };

  return (
    <Modal open={open} onClose={onClose} title="Service Report" subtitle={`${job.clientName} · ${job.serviceType} · ${job.id}`} maxWidth={640}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 12 }}>
          <Input label="Technician" value={technicianName} onChange={e => setTechnicianName(e.target.value)} placeholder="Name of technician on-site" />
          <Input label="Units serviced" type="number" min={1} value={unitsServiced} onChange={e => setUnitsServiced(e.target.value)} />
        </div>
        <Textarea label="Work performed *" value={workPerformed} onChange={e => setWorkPerformed(e.target.value)} placeholder="e.g. Full chemical wash on 2 split-type units. Coils and filters cleaned, drain line flushed." error={error} />
        <Textarea label="Findings / diagnosis" value={findings} onChange={e => setFindings(e.target.value)} placeholder="Any issues found on-site (leaks, worn parts, refrigerant level, etc.)" style={{ minHeight: 80 }} />
        <Textarea label="Parts used / materials" value={partsUsed} onChange={e => setPartsUsed(e.target.value)} placeholder="e.g. 1× capacitor, anti-bacterial treatment" style={{ minHeight: 70 }} />
        <Textarea label="Recommendations" value={recommendations} onChange={e => setRecommendations(e.target.value)} placeholder="e.g. Recommend deep clean in 6 months; monitor cooling performance." style={{ minHeight: 70 }} />

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <Button variant="ghost" size="sm" onClick={handlePrint} icon={<span>🖨️</span>}>Print</Button>
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="success" size="sm" onClick={handleSave}>Save report</Button>
        </div>
      </div>
    </Modal>
  );
};

export default ServiceReportModal;
