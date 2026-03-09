// src/pages/Reminders.jsx
import { useState, useEffect } from 'react';
import { remindersDB, leadsDB } from '../db/database';
import { formatRelativeTime, STAGE_BADGE } from '../utils/helpers';
import { useToast } from '../hooks/useToast';

export default function Reminders({ onNavigate }) {
  const [reminders, setReminders] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const toast = useToast();

  function load() {
    setReminders(remindersDB.getPending());
    // Leads inactive 1+ days
    const all = leadsDB.getAll();
    setOverdue(all.filter(l => (l.days_inactive || 0) >= 1 && !['Booked', 'Lost'].includes(l.stage)));
  }

  useEffect(() => { load(); }, []);

  function done(id) {
    remindersDB.markDone(id);
    toast('Reminder marked as done', 'success');
    load();
  }

  const day7 = overdue.filter(l => (l.days_inactive || 0) >= 7);
  const day3 = overdue.filter(l => (l.days_inactive || 0) >= 3 && (l.days_inactive || 0) < 7);
  const day1 = overdue.filter(l => (l.days_inactive || 0) >= 1 && (l.days_inactive || 0) < 3);

  return (
    <div style={{ maxWidth: 760 }}>
      {/* Day 7 escalations */}
      {day7.length > 0 && (
        <div className="card mb-3">
          <div className="card-title" style={{ color: 'var(--red)' }}>🔴 Day 7 Escalations — Immediate Action Required</div>
          {day7.map(l => <LeadReminderRow key={l.id} lead={l} severity="danger" onNavigate={onNavigate} />)}
        </div>
      )}

      {/* Day 3 reminders */}
      {day3.length > 0 && (
        <div className="card mb-3">
          <div className="card-title" style={{ color: 'var(--yellow)' }}>🟡 Day 3 Follow-ups Due</div>
          {day3.map(l => <LeadReminderRow key={l.id} lead={l} severity="warning" onNavigate={onNavigate} />)}
        </div>
      )}

      {/* Day 1 reminders */}
      {day1.length > 0 && (
        <div className="card mb-3">
          <div className="card-title" style={{ color: 'var(--blue)' }}>🔵 Day 1 Follow-ups</div>
          {day1.map(l => <LeadReminderRow key={l.id} lead={l} severity="info" onNavigate={onNavigate} />)}
        </div>
      )}

      {/* System reminders */}
      {reminders.length > 0 && (
        <div className="card mb-3">
          <div className="card-title">📋 System Reminders</div>
          {reminders.map(r => (
            <div key={r.id} className={`alert-item${r.message.includes('7 days') ? ' danger' : ''}`} style={{ marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{r.lead_name}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{r.message}</div>
                <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>Due: {formatRelativeTime(r.due_at)}</div>
              </div>
              <button className="btn btn-success btn-xs" onClick={() => done(r.id)}>✓ Done</button>
            </div>
          ))}
        </div>
      )}

      {/* No reminders */}
      {day7.length === 0 && day3.length === 0 && day1.length === 0 && reminders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text2)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>All caught up!</div>
          <div style={{ fontSize: 13 }}>No pending follow-ups or reminders at this time.</div>
        </div>
      )}

      {/* Logic explanation */}
      <div className="card">
        <div className="card-title">⏰ Reminder Schedule Logic</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { day: 'Day 1', color: 'var(--blue)', desc: 'First follow-up reminder to assigned agent. Response required.' },
            { day: 'Day 3', color: 'var(--yellow)', desc: 'Second reminder sent + manager notification triggered.' },
            { day: 'Day 7', color: 'var(--red)', desc: 'Escalation alert. Option to reassign lead or mark as Lost.' },
          ].map(({ day, color, desc }) => (
            <div key={day} className="flex gap-3 items-center" style={{ padding: '10px 12px', background: 'var(--surface2)', borderRadius: 8 }}>
              <div style={{ background: color + '20', color, borderRadius: 8, padding: '4px 10px', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap' }}>
                {day}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LeadReminderRow({ lead, severity, onNavigate }) {
  const colors = { danger: 'var(--red)', warning: 'var(--yellow)', info: 'var(--blue)' };
  return (
    <div className="flex items-center gap-3" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors[severity], flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{lead.name}</div>
        <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 1 }}>
          +91 {lead.phone} · <span className={`badge ${STAGE_BADGE[lead.stage]}`} style={{ fontSize: 9 }}>{lead.stage}</span>
          · Agent: {lead.agent_name || '—'}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: colors[severity] }}>{lead.days_inactive}d inactive</div>
        <button
          className="btn btn-ghost btn-xs mt-1"
          onClick={() => onNavigate('leads')}
        >
          View Lead
        </button>
      </div>
    </div>
  );
}
