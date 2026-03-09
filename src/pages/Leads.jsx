// src/pages/Leads.jsx
import { useState, useEffect, useCallback } from 'react';
import { leadsDB } from '../db/database';
import { STAGES, STAGE_BADGE, SOURCES, agentInitials, agentColor, formatRelativeTime } from '../utils/helpers';
import LeadModal from '../components/LeadModal';
import { useToast } from '../hooks/useToast';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [filters, setFilters] = useState({ search: '', stage: '', source: '' });
  const [selectedId, setSelectedId] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setLeads(leadsDB.getAll(filters));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  function moveStage(e, id, stage) {
    e.stopPropagation();
    const ci = STAGES.indexOf(stage);
    if (ci < STAGES.length - 1) {
      leadsDB.updateStage(id, STAGES[ci + 1]);
      toast(`Moved to "${STAGES[ci + 1]}"`, 'success');
      load();
    }
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        <input
          className="form-input"
          placeholder="🔍  Search name, phone, area..."
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select className="form-input" style={{ width: 180 }} value={filters.stage} onChange={e => setFilters(f => ({ ...f, stage: e.target.value }))}>
          <option value="">All Stages</option>
          {STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-input" style={{ width: 150 }} value={filters.source} onChange={e => setFilters(f => ({ ...f, source: e.target.value }))}>
          <option value="">All Sources</option>
          {SOURCES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ search: '', stage: '', source: '' })}>Clear</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Lead</th>
              <th>Phone</th>
              <th>Source</th>
              <th>Stage</th>
              <th>Agent</th>
              <th>Budget</th>
              <th>Area</th>
              <th>Inactive</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text2)' }}>No leads found</td></tr>
            )}
            {leads.map(l => {
              const ac = agentColor(l.agent_id);
              const isOverdue = (l.days_inactive || 0) >= 1 && !['Booked', 'Lost'].includes(l.stage);
              return (
                <tr key={l.id} onClick={() => setSelectedId(l.id)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`overdue-dot ${l.priority}`} />
                      <span style={{ fontWeight: 600 }}>{l.name}</span>
                    </div>
                  </td>
                  <td className="text-muted">+91 {l.phone}</td>
                  <td><span className="source-tag">{l.source}</span></td>
                  <td><span className={`badge ${STAGE_BADGE[l.stage]}`}>{l.stage}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="avatar" style={{ width: 22, height: 22, fontSize: 9, background: ac.bg, color: ac.color }}>
                        {agentInitials(l.agent_name)}
                      </div>
                      <span style={{ fontSize: 12 }}>{l.agent_name || '—'}</span>
                    </div>
                  </td>
                  <td className="text-muted" style={{ fontSize: 12 }}>{l.budget || '—'}</td>
                  <td className="text-muted" style={{ fontSize: 12 }}>{l.area || '—'}</td>
                  <td>
                    {isOverdue ? (
                      <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>{l.days_inactive}d ⚠️</span>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text2)' }}>{formatRelativeTime(l.last_activity)}</span>
                    )}
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <button
                      className="btn btn-ghost btn-xs"
                      onClick={e => moveStage(e, l.id, l.stage)}
                      disabled={['Booked', 'Lost'].includes(l.stage)}
                    >
                      Move →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ padding: '12px 14px', fontSize: 11, color: 'var(--text2)', borderTop: '1px solid var(--border)', background: 'var(--surface)', borderRadius: '0 0 14px 14px' }}>
        Showing {leads.length} lead{leads.length !== 1 ? 's' : ''}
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
