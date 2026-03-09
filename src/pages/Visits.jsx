// src/pages/Visits.jsx
import { useState, useEffect } from 'react';
import { visitsDB, leadsDB, agentsDB } from '../db/database';
import { PROPERTIES, agentColor, agentInitials, outcomeLabel, outcomeBadgeClass } from '../utils/helpers';
import { useToast } from '../hooks/useToast';

export default function Visits() {
  const [visits, setVisits] = useState([]);
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState({ lead_id: '', property: PROPERTIES[0], visit_date: '', visit_time: '11:00 AM', agent_id: '', notes: '' });
  const toast = useToast();

  const TIMES = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];

  function load() {
    setVisits(visitsDB.getAll());
    setLeads(leadsDB.getAll().filter(l => !['Booked', 'Lost'].includes(l.stage)));
    const ags = agentsDB.getAll().filter(a => a.role === 'agent');
    setAgents(ags);
    if (ags.length && !form.agent_id) setForm(f => ({ ...f, agent_id: ags[0].id, lead_id: '' }));
  }

  useEffect(() => {
    load();
    // Set today as default date
    const today = new Date().toISOString().split('T')[0];
    setForm(f => ({ ...f, visit_date: today }));
  }, []);

  function submit(e) {
    e.preventDefault();
    if (!form.lead_id) { toast('Please select a lead', 'warning'); return; }
    visitsDB.create(form);
    toast('Visit scheduled successfully!', 'success');
    load();
  }

  function updateOutcome(id, outcome) {
    visitsDB.updateOutcome(id, outcome);
    toast(`Visit outcome updated: ${outcomeLabel(outcome)}`, 'success');
    load();
  }

  const upcomingVisits = visits.filter(v => v.outcome === 'pending');
  const pastVisits = visits.filter(v => v.outcome !== 'pending');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 24 }}>
      {/* Schedule form */}
      <div className="card" style={{ alignSelf: 'start' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Schedule a Visit</div>
        <div className="text-xs text-muted mb-4">Book a property visit for a lead</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Lead</label>
            <select className="form-input" value={form.lead_id} onChange={e => setForm(f => ({ ...f, lead_id: e.target.value }))}>
              <option value="">Select lead...</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.name} — +91 {l.phone}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Property</label>
            <select className="form-input" value={form.property} onChange={e => setForm(f => ({ ...f, property: e.target.value }))}>
              {PROPERTIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Visit Date</label>
              <input type="date" className="form-input" value={form.visit_date} onChange={e => setForm(f => ({ ...f, visit_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Time Slot</label>
              <select className="form-input" value={form.visit_time} onChange={e => setForm(f => ({ ...f, visit_time: e.target.value }))}>
                {TIMES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Visiting Staff</label>
            <select className="form-input" value={form.agent_id} onChange={e => setForm(f => ({ ...f, agent_id: e.target.value }))}>
              {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-input" rows={2} placeholder="Any special instructions..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <button type="submit" className="btn btn-primary w-full justify-center">
            📅 Schedule Visit
          </button>
        </form>
      </div>

      {/* Visit list */}
      <div>
        <div className="section-title">Upcoming Visits ({upcomingVisits.length})</div>
        {upcomingVisits.length === 0 && <div className="text-muted text-sm mb-4">No upcoming visits scheduled.</div>}
        {upcomingVisits.map(v => <VisitCard key={v.id} visit={v} onOutcome={updateOutcome} />)}

        {pastVisits.length > 0 && (
          <>
            <div className="section-title mt-4">Past Visits</div>
            {pastVisits.map(v => <VisitCard key={v.id} visit={v} onOutcome={updateOutcome} />)}
          </>
        )}
      </div>
    </div>
  );
}

function VisitCard({ visit, onOutcome }) {
  const d = new Date(visit.visit_date);
  const day = isNaN(d) ? '?' : d.getDate();
  const month = isNaN(d) ? '?' : d.toLocaleString('default', { month: 'short' });
  const ac = agentColor(visit.assigned_agent_id);

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
      <div style={{ background: 'var(--accent)', borderRadius: 10, padding: '10px 12px', textAlign: 'center', minWidth: 52 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'white', lineHeight: 1 }}>{day}</div>
        <div style={{ fontSize: 9, color: 'rgba(255,255,255,.85)', textTransform: 'uppercase', letterSpacing: 1 }}>{month}</div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{visit.lead_name}</div>
        <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>🏠 {visit.property}</div>
        <div className="flex items-center gap-2 mt-1">
          <span style={{ fontSize: 11, color: 'var(--text2)' }}>🕐 {visit.visit_time}</span>
          <span style={{ fontSize: 11, color: 'var(--text2)' }}>·</span>
          <div className="avatar" style={{ width: 16, height: 16, fontSize: 7, background: ac.bg, color: ac.color }}>{agentInitials(visit.agent_name)}</div>
          <span style={{ fontSize: 11, color: 'var(--text2)' }}>{visit.agent_name}</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
        <span className={`badge ${outcomeBadgeClass(visit.outcome)}`}>{outcomeLabel(visit.outcome)}</span>
        {visit.outcome === 'pending' && (
          <select
            className="form-input"
            style={{ width: 'auto', fontSize: 11, padding: '3px 8px' }}
            value=""
            onChange={e => e.target.value && onOutcome(visit.id, e.target.value)}
          >
            <option value="">Update outcome...</option>
            <option value="booked">✅ Booked</option>
            <option value="considering">🤔 Considering</option>
            <option value="not_interested">❌ Not Interested</option>
          </select>
        )}
      </div>
    </div>
  );
}
