// src/components/LeadModal.jsx
import { useState, useEffect } from 'react';
import { leadsDB, activitiesDB } from '../db/database';
import { STAGES, STAGE_BADGE, formatRelativeTime, getActivityIcon, getActivityColor, agentInitials, agentColor } from '../utils/helpers';
import { useToast } from '../hooks/useToast';

export default function LeadModal({ leadId, onClose, onUpdate }) {
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [note, setNote] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (!leadId) return;
    load();
  }, [leadId]);

  function load() {
    setLead(leadsDB.getById(leadId));
    setActivities(activitiesDB.getByLead(leadId));
  }

  function moveStage() {
    const ci = STAGES.indexOf(lead.stage);
    if (ci < STAGES.length - 1) {
      leadsDB.updateStage(leadId, STAGES[ci + 1]);
      toast(`Moved to "${STAGES[ci + 1]}"`, 'success');
      load();
      onUpdate?.();
    }
  }

  function addNote() {
    if (!note.trim()) return;
    activitiesDB.add(leadId, lead.agent_id, 'note', note.trim());
    setNote('');
    load();
    toast('Note added', 'success');
  }

  if (!lead) return null;
  const ac = agentColor(lead.agent_id);
  const ci = STAGES.indexOf(lead.stage);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">{lead.name}</div>
            <div className="text-xs text-muted mt-1">+91 {lead.phone} · {lead.source}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Info grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
            {[
              ['Stage', <span className={`badge ${STAGE_BADGE[lead.stage]}`}>{lead.stage}</span>],
              ['Agent', <span className="flex items-center gap-2"><div className="avatar" style={{ width: 22, height: 22, fontSize: 9, background: ac.bg, color: ac.color }}>{agentInitials(lead.agent_name)}</div>{lead.agent_name}</span>],
              ['Budget', lead.budget || '—'],
              ['Area', lead.area || '—'],
              ['Room Type', lead.room_type || '—'],
              ['Priority', <span className={`badge priority-${lead.priority}`}>{lead.priority}</span>],
              ['Created', formatRelativeTime(lead.created_at)],
              ['Last Activity', formatRelativeTime(lead.last_activity)],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                <span className="text-muted">{k}</span>
                <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Notes */}
          {lead.notes && (
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', fontSize: 12, marginBottom: 16, color: 'var(--text2)' }}>
              📝 {lead.notes}
            </div>
          )}

          {/* Pipeline progress */}
          <div className="section-title">Pipeline Progress</div>
          <div style={{ display: 'flex', gap: 3, marginBottom: 20, flexWrap: 'wrap' }}>
            {STAGES.map((s, i) => (
              <div key={s} style={{
                flex: 1, minWidth: 60, height: 5, borderRadius: 3,
                background: i <= ci ? (s === 'Lost' ? 'var(--red)' : s === 'Booked' ? 'var(--green)' : 'var(--accent)') : 'var(--border)',
                transition: 'background 0.3s'
              }} title={s} />
            ))}
          </div>

          {/* Add note */}
          <div className="section-title">Add Activity</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              className="form-input"
              placeholder="Add a note, call log, or update..."
              value={note}
              onChange={e => setNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNote()}
            />
            <button className="btn btn-primary btn-sm" onClick={addNote} style={{ whiteSpace: 'nowrap' }}>Add</button>
          </div>

          {/* Timeline */}
          <div className="section-title">Activity Timeline</div>
          <ul className="timeline">
            {activities.map(a => (
              <li key={a.id} className="tl-item">
                <div className="tl-dot" style={{ background: getActivityColor(a.type) }}>
                  {getActivityIcon(a.type)}
                </div>
                <div>
                  <div className="tl-text">{a.description}</div>
                  <div className="tl-time">{a.agent_name || 'System'} · {formatRelativeTime(a.created_at)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="modal-footer">
          {ci < STAGES.length - 1 && (
            <button className="btn btn-primary" onClick={moveStage}>
              Move to "{STAGES[ci + 1]}" →
            </button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
