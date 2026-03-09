// src/pages/Capture.jsx
import { useState } from 'react';
import { leadsDB, agentsDB } from '../db/database';
import { SOURCES, BUDGETS, AREAS, ROOM_TYPES, agentInitials, agentColor } from '../utils/helpers';
import { useToast } from '../hooks/useToast';

const INIT = { name: '', phone: '', email: '', source: 'WhatsApp', budget: '8k-12k', area: 'Koramangala', room_type: 'Single', notes: '' };

export default function Capture({ onNavigate }) {
  const [form, setForm] = useState(INIT);
  const [assignedAgent, setAssignedAgent] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const toast = useToast();

  function set(k, v) {
    setForm(f => ({ ...f, [k]: v }));
    // Preview round-robin assignment
    if (k === 'source' || !assignedAgent) {
      const agents = agentsDB.getAll().filter(a => a.role === 'agent');
      if (agents.length) {
        const sorted = [...agents].sort((a, b) => (a.lead_count || 0) - (b.lead_count || 0));
        setAssignedAgent(sorted[0]);
      }
    }
  }

  function submit(e) {
    e.preventDefault();
    if (!form.name || !form.phone) { toast('Name and phone are required', 'warning'); return; }
    const id = leadsDB.create(form);
    toast(`Lead "${form.name}" captured & assigned!`, 'success');
    setTimeout(() => toast('📱 Day 1 follow-up reminder scheduled', 'info'), 1200);
    setForm(INIT);
    setSubmitted(id);
  }

  if (submitted) return (
    <div style={{ maxWidth: 500, margin: '40px auto', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Lead Captured!</div>
      <div style={{ color: 'var(--text2)', marginBottom: 24 }}>The lead has been added to the CRM and auto-assigned to an agent.</div>
      <div className="flex gap-2 justify-center">
        <button className="btn btn-primary" onClick={() => { setSubmitted(false); }}>Add Another</button>
        <button className="btn btn-ghost" onClick={() => onNavigate('leads')}>View All Leads</button>
      </div>
    </div>
  );

  const ac = assignedAgent ? agentColor(assignedAgent.id) : null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 24, maxWidth: 900 }}>
      {/* Form */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>New Lead Entry</div>
        <div className="text-muted text-sm mb-4">Simulates auto-capture from WhatsApp / Website / Tally.so / Google Forms</div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Source Channel</label>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              {SOURCES.map(s => (
                <button
                  key={s}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    background: form.source === s ? 'var(--accent)' : 'var(--surface2)',
                    color: form.source === s ? 'white' : 'var(--text2)',
                    border: `1px solid ${form.source === s ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                  onClick={() => set('source', s)}
                >
                  {s === 'WhatsApp' ? '💬' : s === 'Website' ? '🌐' : s === 'Instagram' ? '📸' : s === 'Phone' ? '📞' : '👥'} {s}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="Ravi Kumar" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input className="form-input" placeholder="98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="ravi@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Monthly Budget</label>
              <select className="form-input" value={form.budget} onChange={e => set('budget', e.target.value)}>
                {BUDGETS.map(b => <option key={b}>₹{b}/mo</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Area</label>
              <select className="form-input" value={form.area} onChange={e => set('area', e.target.value)}>
                {AREAS.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Room Type</label>
              <select className="form-input" value={form.room_type} onChange={e => set('room_type', e.target.value)}>
                {ROOM_TYPES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-input" value={form.priority || 'warm'} onChange={e => set('priority', e.target.value)}>
                <option value="hot">🔥 Hot</option>
                <option value="warm">🌤 Warm</option>
                <option value="cold">🧊 Cold</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Requirement Notes</label>
            <textarea className="form-input" placeholder="Any special requirements, preferences..." value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          <button type="submit" className="btn btn-primary w-full justify-center">
            ⚡ Capture Lead & Auto-Assign
          </button>
        </form>
      </div>

      {/* Preview */}
      <div>
        <div className="card mb-3">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Live Preview</div>
          <div className="text-xs text-muted mb-3">How this lead will appear in the CRM</div>
          {[
            ['Name', form.name || '—'],
            ['Phone', form.phone ? '+91 ' + form.phone : '—'],
            ['Source', <span className="source-tag">{form.source}</span>],
            ['Budget', form.budget],
            ['Area', form.area],
            ['Room', form.room_type],
            ['Stage', <span className="badge badge-new">New Lead</span>],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between items-center" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
              <span className="text-muted">{k}</span>
              <span style={{ fontWeight: 500 }}>{v}</span>
            </div>
          ))}
        </div>

        {ac && (
          <div style={{ background: 'rgba(249,115,22,0.08)', border: '1px dashed rgba(249,115,22,0.3)', borderRadius: 10, padding: '14px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 22 }}>🤖</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>Auto-Assignment (Round Robin)</div>
              <div className="flex items-center gap-2 mt-1">
                <div className="avatar" style={{ width: 22, height: 22, fontSize: 9, background: ac.bg, color: ac.color }}>
                  {agentInitials(assignedAgent.name)}
                </div>
                <span style={{ fontSize: 12 }}>{assignedAgent.name}</span>
                <span style={{ fontSize: 10, color: 'var(--text2)' }}>({assignedAgent.lead_count || 0} leads)</span>
              </div>
            </div>
          </div>
        )}

        <div className="card mt-3">
          <div className="card-title">How Auto-Capture Works</div>
          {[
            ['Tally.so / Google Forms', 'Webhook triggers on form submit → creates lead instantly'],
            ['WhatsApp', 'Twilio / Meta API → bot captures name, phone, requirement'],
            ['Website', 'JS snippet on your site → posts to /api/leads on form submit'],
            ['Instagram / FB', 'Meta Lead Ads integration → leads sync automatically'],
          ].map(([source, desc]) => (
            <div key={source} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{source}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
