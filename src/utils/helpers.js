// src/utils/helpers.js

export const STAGES = [
  'New Lead', 'Contacted', 'Requirement Collected',
  'Property Suggested', 'Visit Scheduled', 'Visit Completed',
  'Booked', 'Lost',
];

export const STAGE_COLORS = {
  'New Lead': '#3b82f6',
  'Contacted': '#a855f7',
  'Requirement Collected': '#eab308',
  'Property Suggested': '#f97316',
  'Visit Scheduled': '#22c55e',
  'Visit Completed': '#4ade80',
  'Booked': '#22c55e',
  'Lost': '#ef4444',
};

export const STAGE_BADGE = {
  'New Lead': 'badge-new',
  'Contacted': 'badge-contacted',
  'Requirement Collected': 'badge-req',
  'Property Suggested': 'badge-suggested',
  'Visit Scheduled': 'badge-visit',
  'Visit Completed': 'badge-completed',
  'Booked': 'badge-booked',
  'Lost': 'badge-lost',
};

export const SOURCES = ['WhatsApp', 'Website', 'Instagram', 'Phone', 'Referral'];
export const BUDGETS = ['5k-8k', '8k-12k', '12k-18k', '18k+'];
export const AREAS = ['Koramangala', 'HSR Layout', 'Indiranagar', 'BTM Layout', 'Whitefield', 'Electronic City'];
export const ROOM_TYPES = ['Single', '2-sharing', '3-sharing', 'Premium'];
export const PROPERTIES = [
  'Gharpayy Koramangala Block A – 4th Floor',
  'Gharpayy HSR Sector 2 – Premium Wing',
  'Gharpayy Indiranagar – 100ft Road',
  'Gharpayy BTM 2nd Stage',
  'Gharpayy Whitefield Hub',
];

export function formatRelativeTime(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

export function getActivityIcon(type) {
  const icons = { note: '📝', stage_change: '🔄', call: '📞', whatsapp: '💬', visit: '🏠', email: '📧' };
  return icons[type] || '📌';
}

export function getActivityColor(type) {
  const colors = { note: 'rgba(59,130,246,.2)', stage_change: 'rgba(249,115,22,.2)', call: 'rgba(34,197,94,.2)', whatsapp: 'rgba(34,197,94,.2)', visit: 'rgba(168,85,247,.2)' };
  return colors[type] || 'rgba(100,116,139,.2)';
}

export function agentInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function agentColor(id) {
  const colors = ['rgba(59,130,246,.2)', 'rgba(249,115,22,.2)', 'rgba(168,85,247,.2)', 'rgba(34,197,94,.2)', 'rgba(234,179,8,.2)'];
  const text = ['#3b82f6', '#f97316', '#a855f7', '#22c55e', '#eab308'];
  const i = (id || 1) % colors.length;
  return { bg: colors[i], color: text[i] };
}

export function outcomeLabel(o) {
  const map = { pending: '⏳ Pending', booked: '✅ Booked', considering: '🤔 Considering', not_interested: '❌ Not Interested' };
  return map[o] || o;
}

export function outcomeBadgeClass(o) {
  const map = { pending: 'badge-req', booked: 'badge-booked', considering: 'badge-visit', not_interested: 'badge-lost' };
  return map[o] || '';
}
