// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { statsDB, leadsDB, agentsDB, remindersDB } from '../db/database';
import { STAGES, STAGE_COLORS, agentInitials, agentColor, formatRelativeTime } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({});
  const [stageStats, setStageStats] = useState([]);
  const [agents, setAgents] = useState([]);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    setStats(statsDB.getSummary());
    const raw = leadsDB.getStageStats();
    setStageStats(STAGES.map(s => ({ stage: s, count: raw.find(r => r.stage === s)?.count || 0 })));
    setAgents(agentsDB.getAll());
    setReminders(remindersDB.getPending().slice(0, 4));
  }, []);

  const maxLeads = Math.max(...agents.map(a => a.lead_count || 0), 1);

  return (
    <div>
      {/* Stats */}
      <div className="grid-4 mb-4">
        <div className="stat-card orange">
          <div className="stat-label">Total Leads</div>
          <div className="stat-value">{stats.total || 0}</div>
          <div className="stat-trend"><span className="up">+{stats.new_today || 0} today</span></div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Visits Scheduled</div>
          <div className="stat-value">{stats.visits_scheduled || 0}</div>
          <div className="stat-trend">Pending outcomes</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Bookings</div>
          <div className="stat-value">{stats.bookings || 0}</div>
          <div className="stat-trend">
            <span className="up">
              {stats.total ? Math.round((stats.bookings / stats.total) * 100) : 0}%
            </span> conversion
          </div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Overdue Follow-ups</div>
          <div className="stat-value">{stats.overdue || 0}</div>
          <div className="stat-trend" style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => onNavigate('reminders')}>
            View all →
          </div>
        </div>
      </div>

      {/* Pipeline bar chart */}
      <div className="section-title">Pipeline Overview</div>
      <div className="card mb-4">
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={stageStats} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <XAxis dataKey="stage" tick={{ fontSize: 9, fill: '#64748b', fontFamily: 'DM Sans' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, color: 'var(--text)' }}
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {stageStats.map((entry, i) => (
                <Cell key={i} fill={STAGE_COLORS[entry.stage] || '#3b82f6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2">
        {/* Agent performance */}
        <div className="card">
          <div className="card-title">Agent Performance</div>
          {agents.filter(a => a.role === 'agent').map(agent => {
            const ac = agentColor(agent.id);
            const pct = Math.round(((agent.lead_count || 0) / maxLeads) * 100);
            return (
              <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div className="avatar" style={{ background: ac.bg, color: ac.color }}>{agentInitials(agent.name)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{agent.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: ac.color, borderRadius: 3, transition: 'width 0.5s' }} />
                    </div>
                    <span style={{ fontSize: 11, color: ac.color, fontWeight: 700, width: 20 }}>{agent.lead_count || 0}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--green)', fontWeight: 700 }}>{agent.bookings || 0} 🏠</div>
                  <div style={{ fontSize: 9, color: 'var(--text2)' }}>booked</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-title">System Alerts</div>
          {reminders.length === 0 && (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text2)', fontSize: 13 }}>
              ✅ No pending reminders
            </div>
          )}
          {reminders.map(r => {
            const days = r.lead_stage ? '' : '';
            const isDanger = r.message.includes('7 days') || r.message.includes('overdue');
            return (
              <div key={r.id} className={`alert-item${isDanger ? ' danger' : ''}`}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: isDanger ? 'var(--red)' : 'var(--yellow)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{r.lead_name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 1 }}>{r.message.slice(0, 60)}...</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text2)' }}>
                  {formatRelativeTime(r.due_at)}
                </div>
              </div>
            );
          })}
          <button className="btn btn-ghost btn-sm w-full mt-2" style={{ justifyContent: 'center' }} onClick={() => onNavigate('reminders')}>
            View all reminders →
          </button>
        </div>
      </div>
    </div>
  );
}
