// src/pages/Pipeline.jsx
import { useState, useEffect } from 'react';
import { leadsDB } from '../db/database';
import { STAGES, STAGE_COLORS, STAGE_BADGE, agentInitials, agentColor, formatRelativeTime } from '../utils/helpers';
import LeadModal from '../components/LeadModal';

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  function load() { setLeads(leadsDB.getAll()); }
  useEffect(() => { load(); }, []);

  const byStage = STAGES.reduce((acc, s) => {
    acc[s] = leads.filter(l => l.stage === s);
    return acc;
  }, {});

  return (
    <div>
      <div className="kanban-board">
        {STAGES.map(stage => {
          const col = byStage[stage] || [];
          const color = STAGE_COLORS[stage];
          return (
            <div key={stage} className="k-col">
              <div className="k-header" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <span className="k-title" style={{ color }}>{stage}</span>
                <span className="k-count" style={{ background: `${color}22`, color }}>{col.length}</span>
              </div>
              <div className="k-body">
                {col.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 11, color: 'var(--muted)' }}>
                    Empty
                  </div>
                )}
                {col.map(l => {
                  const ac = agentColor(l.agent_id);
                  const isOverdue = (l.days_inactive || 0) >= 1 && !['Booked', 'Lost'].includes(l.stage);
                  return (
                    <div key={l.id} className="k-card" onClick={() => setSelectedId(l.id)}>
                      <div className="k-card-name">
                        <span className={`overdue-dot ${l.priority}`} />
                        {l.name}
                        {isOverdue && <span style={{ fontSize: 9, color: 'var(--red)', marginLeft: 4, fontWeight: 700 }}>{l.days_inactive}d</span>}
                      </div>
                      <div className="k-card-meta">
                        <span className="source-tag" style={{ fontSize: 9, padding: '1px 5px' }}>{l.source}</span>
                        <span>{l.budget || '—'}</span>
                      </div>
                      <div className="k-card-meta" style={{ marginTop: 5 }}>
                        <div className="avatar" style={{ width: 16, height: 16, fontSize: 7, background: ac.bg, color: ac.color }}>
                          {agentInitials(l.agent_name)}
                        </div>
                        <span style={{ color: 'var(--muted)' }}>{l.area}</span>
                      </div>
                      {isOverdue && (
                        <div style={{ marginTop: 6, fontSize: 9, color: 'var(--red)', fontWeight: 600 }}>
                          ⚠️ Inactive {l.days_inactive} day{l.days_inactive > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {selectedId && (
        <LeadModal
          leadId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdate={load}
        />
      )}
    </div>
  );
}
