// src/App.jsx
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Capture from './pages/Capture';
import Visits from './pages/Visits';
import Reminders from './pages/Reminders';
import { remindersDB, leadsDB } from './db/database';
import { useToast } from './hooks/useToast';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  leads: 'All Leads',
  pipeline: 'Pipeline Board',
  capture: 'Lead Capture',
  visits: 'Visit Schedule',
  reminders: 'Reminders & Follow-ups',
};

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [badges, setBadges] = useState({});
  const toast = useToast();

  function loadBadges() {
    const remCount = remindersDB.getPending().length;
    const allLeads = leadsDB.getAll();
    const overdueCount = allLeads.filter(l =>
      (l.days_inactive || 0) >= 1 && !['Booked', 'Lost'].includes(l.stage)
    ).length;
    setBadges({
      leads: allLeads.length,
      reminders: remCount + overdueCount,
    });
  }

  useEffect(() => {
    loadBadges();
    // Simulate incoming lead notification
    const t1 = setTimeout(() => toast('📱 New WhatsApp lead: Ravi Kumar (+91 98765 XXXXX)', 'success'), 2500);
    const t2 = setTimeout(() => toast('⚠️ SLA Alert: Kiran Patel — no response in 5 min!', 'danger'), 6000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  function navigate(p) {
    setPage(p);
    loadBadges();
  }

  return (
    <div className="app-layout">
      <Sidebar active={page} onChange={navigate} badges={badges} />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">{PAGE_TITLES[page]}</div>
          <button className="btn btn-ghost btn-sm" onClick={() => { loadBadges(); toast('Data refreshed', 'info'); }}>
            ↻ Refresh
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('capture')}>
            + New Lead
          </button>
        </div>
        <div className="page-content">
          {page === 'dashboard'  && <Dashboard onNavigate={navigate} />}
          {page === 'leads'      && <Leads />}
          {page === 'pipeline'   && <Pipeline />}
          {page === 'capture'    && <Capture onNavigate={navigate} />}
          {page === 'visits'     && <Visits />}
          {page === 'reminders'  && <Reminders onNavigate={navigate} />}
        </div>
      </div>
    </div>
  );
}
