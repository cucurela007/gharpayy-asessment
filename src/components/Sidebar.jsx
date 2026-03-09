// src/components/Sidebar.jsx
import { agentInitials, agentColor } from '../utils/helpers';

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',       icon: '⬡' },
  { id: 'leads',      label: 'All Leads',        icon: '◎', badgeKey: 'leads' },
  { id: 'pipeline',   label: 'Pipeline',         icon: '▤' },
  { id: 'capture',    label: 'Lead Capture',     icon: '⊕' },
  { id: 'visits',     label: 'Visit Schedule',   icon: '◷' },
  { id: 'reminders',  label: 'Reminders',        icon: '◈', badgeKey: 'reminders', danger: true },
];

export default function Sidebar({ active, onChange, badges = {} }) {
  const ac = agentColor(5);
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">Gharpayy</div>
        <div className="sidebar-logo-sub">CRM System</div>
      </div>
      <nav className="sidebar-nav">
        {NAV.map(item => (
          <div
            key={item.id}
            className={`nav-item${active === item.id ? ' active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {item.badgeKey && badges[item.badgeKey] ? (
              <span className={`nav-badge${item.danger ? ' danger' : ''}`}>
                {badges[item.badgeKey]}
              </span>
            ) : null}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="flex items-center gap-2">
          <div className="avatar" style={{ background: ac.bg, color: ac.color }}>AD</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>Admin</div>
            <div style={{ fontSize: 10, color: 'var(--text2)' }}>Manager</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
