// src/db/database.js
// Uses sql.js loaded from CDN (avoids ESM export issues with the npm package).
// In production, replace with a real backend API + PostgreSQL.

let db = null;

function loadSqlJs() {
  return new Promise((resolve, reject) => {
    if (window.initSqlJs) { resolve(window.initSqlJs); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js';
    script.onload = () => resolve(window.initSqlJs);
    script.onerror = () => reject(new Error('Failed to load sql.js from CDN'));
    document.head.appendChild(script);
  });
}

export async function initDB() {
  if (db) return db;

  const initSqlJs = await loadSqlJs();
  const SQL = await initSqlJs({
    locateFile: (file) =>
      `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
  });

  db = new SQL.Database();
  createSchema();
  seedData();
  return db;
}

function createSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      role TEXT DEFAULT 'agent',
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      source TEXT NOT NULL,           -- WhatsApp | Website | Instagram | Phone | Referral
      stage TEXT DEFAULT 'New Lead',  -- pipeline stage
      agent_id INTEGER,
      budget TEXT,
      area TEXT,
      room_type TEXT,
      notes TEXT,
      priority TEXT DEFAULT 'warm',   -- hot | warm | cold
      last_activity TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      agent_id INTEGER,
      type TEXT NOT NULL,   -- note | stage_change | call | whatsapp | visit
      description TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (lead_id) REFERENCES leads(id),
      FOREIGN KEY (agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      property TEXT NOT NULL,
      visit_date TEXT NOT NULL,
      visit_time TEXT NOT NULL,
      assigned_agent_id INTEGER,
      outcome TEXT DEFAULT 'pending',  -- pending | booked | considering | not_interested
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (lead_id) REFERENCES leads(id),
      FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      agent_id INTEGER,
      message TEXT NOT NULL,
      due_at TEXT NOT NULL,
      done INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (lead_id) REFERENCES leads(id)
    );
  `);
}

function seedData() {
  // Agents
  db.run(`INSERT INTO agents (name, email, phone, role) VALUES
    ('Rahul Sharma', 'rahul@gharpayy.com', '9900001111', 'agent'),
    ('Priya Mehta',  'priya@gharpayy.com', '9900002222', 'agent'),
    ('Arjun Kumar',  'arjun@gharpayy.com', '9900003333', 'agent'),
    ('Sneha Tiwari', 'sneha@gharpayy.com', '9900004444', 'agent'),
    ('Admin User',   'admin@gharpayy.com', '9900005555', 'admin');
  `);

  // Leads
  db.run(`INSERT INTO leads (name, phone, email, source, stage, agent_id, budget, area, room_type, notes, priority, last_activity, created_at) VALUES
    ('Kiran Patel',   '9800111234', 'kiran@email.com',   'WhatsApp',  'New Lead',               1, '8k-12k',  'Koramangala', 'Single',   'Needs attached bath', 'hot',  datetime('now', '-1 hour'),  datetime('now', '-1 hour')),
    ('Meera Rao',     '9765432100', 'meera@email.com',   'Website',   'Requirement Collected',  2, '12k-18k', 'HSR Layout',  '2-sharing','Veg food preferred',  'warm', datetime('now', '-3 days'),  datetime('now', '-5 days')),
    ('Aryan Sharma',  '9988776655', 'aryan@email.com',   'Instagram', 'Property Suggested',     3, '5k-8k',   'BTM Layout',  'Single',   'Ground floor pref',   'warm', datetime('now', '-2 days'),  datetime('now', '-4 days')),
    ('Preethi K.',    '9876543210', 'preethi@email.com', 'Phone',     'Visit Scheduled',        4, '18k+',    'Indiranagar', 'Premium',  'AC room required',    'hot',  datetime('now', '-3 days'),  datetime('now', '-6 days')),
    ('Rohit Verma',   '9123456780', 'rohit@email.com',   'Referral',  'Visit Completed',        1, '8k-12k',  'Whitefield',  'Single',   'Near metro pref',     'warm', datetime('now', '-4 days'),  datetime('now', '-7 days')),
    ('Deepa Singh',   '9012345678', 'deepa@email.com',   'WhatsApp',  'Property Suggested',     2, '12k-18k', 'Koramangala', '2-sharing','Parking required',    'cold', datetime('now', '-7 days'),  datetime('now', '-10 days')),
    ('Sanjay Nair',   '9887766550', 'sanjay@email.com',  'Website',   'Contacted',              3, '5k-8k',   'HSR Layout',  'Single',   'Student budget',      'warm', datetime('now', '-1 day'),   datetime('now', '-2 days')),
    ('Anita Joshi',   '9776655443', 'anita@email.com',   'Instagram', 'Booked',                 1, '8k-12k',  'Indiranagar', 'Single',   'Female hostel pref',  'hot',  datetime('now', '-5 days'),  datetime('now', '-8 days')),
    ('Vikram Das',    '9665544332', 'vikram@email.com',  'Phone',     'Lost',                   4, '5k-8k',   'BTM Layout',  '3-sharing','Budget too tight',    'cold', datetime('now', '-6 days'),  datetime('now', '-9 days')),
    ('Sunita Reddy',  '9554433221', 'sunita@email.com',  'Referral',  'New Lead',               2, '18k+',    'Koramangala', 'Premium',  'Corner room needed',  'hot',  datetime('now', '-30 min'),  datetime('now', '-30 min')),
    ('Arun Menon',    '9443322110', 'arun@email.com',    'WhatsApp',  'Contacted',              3, '8k-12k',  'Whitefield',  'Single',   'Parking needed',      'warm', datetime('now', '-2 days'),  datetime('now', '-3 days')),
    ('Kavya Iyer',    '9332211009', 'kavya@email.com',   'Website',   'Visit Scheduled',        1, '12k-18k', 'HSR Layout',  'Single',   'Female floor pref',   'hot',  datetime('now', '-1 day'),   datetime('now', '-2 days'));
  `);

  // Activities
  db.run(`INSERT INTO activities (lead_id, agent_id, type, description, created_at) VALUES
    (1, 1, 'note',         'Lead captured via WhatsApp bot',                    datetime('now', '-1 hour')),
    (1, 1, 'stage_change', 'Stage set to New Lead. Auto-assigned to Rahul.',    datetime('now', '-1 hour')),
    (2, 2, 'whatsapp',     'Initial message sent. Requirement form shared.',    datetime('now', '-4 days')),
    (2, 2, 'stage_change', 'Moved to Requirement Collected after call.',        datetime('now', '-3 days')),
    (3, 3, 'call',         'Called lead. Explained PG options in BTM.',         datetime('now', '-2 days')),
    (4, 4, 'visit',        'Visit booked for Indiranagar property.',            datetime('now', '-3 days')),
    (5, 1, 'visit',        'Visited Whitefield property. Considering.',         datetime('now', '-2 days')),
    (8, 1, 'stage_change', 'BOOKED! Room confirmed in Indiranagar property.',   datetime('now', '-4 days'));
  `);

  // Visits
  db.run(`INSERT INTO visits (lead_id, property, visit_date, visit_time, assigned_agent_id, outcome) VALUES
    (4, 'Gharpayy Indiranagar – 100ft Road',       date('now', '+3 days'), '11:00 AM', 4, 'pending'),
    (5, 'Gharpayy Whitefield Hub',                 date('now', '+1 day'),  '3:00 PM',  1, 'considering'),
    (12,'Gharpayy HSR Sector 2 – Premium Wing',    date('now', '+5 days'), '10:00 AM', 1, 'pending');
  `);

  // Reminders
  db.run(`INSERT INTO reminders (lead_id, agent_id, message, due_at, done) VALUES
    (6, 2, 'Day 7 follow-up: Deepa Singh inactive for 7 days. Re-engage!',   datetime('now'), 0),
    (2, 2, 'Day 3 follow-up: Meera Rao - check requirement status.',         datetime('now'), 0),
    (9, 4, 'Lead Vikram Das marked Lost. Review reason and archive.',         datetime('now', '-1 day'), 0);
  `);
}

// ========== QUERY HELPERS ==========

export function query(sql, params = []) {
  if (!db) throw new Error('DB not initialized');
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

export function run(sql, params = []) {
  if (!db) throw new Error('DB not initialized');
  db.run(sql, params);
}

export function getOne(sql, params = []) {
  const rows = query(sql, params);
  return rows[0] || null;
}

// ========== LEAD OPERATIONS ==========

export const leadsDB = {
  getAll: (filters = {}) => {
    let sql = `
      SELECT l.*, a.name as agent_name,
        CAST((julianday('now') - julianday(l.last_activity)) AS INTEGER) as days_inactive
      FROM leads l
      LEFT JOIN agents a ON l.agent_id = a.id
      WHERE 1=1
    `;
    const params = [];
    if (filters.stage) { sql += ' AND l.stage = ?'; params.push(filters.stage); }
    if (filters.source) { sql += ' AND l.source = ?'; params.push(filters.source); }
    if (filters.agent_id) { sql += ' AND l.agent_id = ?'; params.push(filters.agent_id); }
    if (filters.search) {
      sql += ' AND (l.name LIKE ? OR l.phone LIKE ? OR l.area LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }
    sql += ' ORDER BY l.created_at DESC';
    return query(sql, params);
  },

  getById: (id) => getOne(`
    SELECT l.*, a.name as agent_name
    FROM leads l LEFT JOIN agents a ON l.agent_id = a.id
    WHERE l.id = ?`, [id]),

  create: (data) => {
    // Round-robin assignment
    const agents = query('SELECT id FROM agents WHERE role = "agent" AND active = 1 ORDER BY id');
    const counts = agents.map(a => ({
      id: a.id,
      count: getOne('SELECT COUNT(*) as c FROM leads WHERE agent_id = ?', [a.id])?.c || 0,
    }));
    const assigned = counts.sort((a, b) => a.count - b.count)[0]?.id || 1;

    run(`INSERT INTO leads (name, phone, email, source, stage, agent_id, budget, area, room_type, notes, priority)
         VALUES (?, ?, ?, ?, 'New Lead', ?, ?, ?, ?, ?, 'warm')`,
      [data.name, data.phone, data.email || '', data.source, assigned,
       data.budget || '', data.area || '', data.room_type || '', data.notes || '']);

    const newLead = getOne('SELECT last_insert_rowid() as id');
    const id = newLead.id;

    // Log activity
    run(`INSERT INTO activities (lead_id, agent_id, type, description) VALUES (?, ?, 'note', ?)`,
      [id, assigned, `Lead captured from ${data.source}. Auto-assigned.`]);

    // Create Day 1 reminder
    run(`INSERT INTO reminders (lead_id, agent_id, message, due_at) VALUES (?, ?, ?, datetime('now', '+1 day'))`,
      [id, assigned, `Day 1 follow-up: Contact ${data.name} (${data.phone})`]);

    return id;
  },

  updateStage: (id, stage) => {
    run(`UPDATE leads SET stage = ?, last_activity = datetime('now') WHERE id = ?`, [stage, id]);
    const lead = leadsDB.getById(id);
    run(`INSERT INTO activities (lead_id, agent_id, type, description) VALUES (?, ?, 'stage_change', ?)`,
      [id, lead.agent_id, `Stage moved to: ${stage}`]);
  },

  getStageStats: () => {
    return query(`
      SELECT stage, COUNT(*) as count FROM leads GROUP BY stage
    `);
  },
};

// ========== AGENT OPERATIONS ==========

export const agentsDB = {
  getAll: () => query(`
    SELECT a.*,
      COUNT(l.id) as lead_count,
      SUM(CASE WHEN l.stage = 'Booked' THEN 1 ELSE 0 END) as bookings
    FROM agents a
    LEFT JOIN leads l ON a.id = l.agent_id
    GROUP BY a.id
    ORDER BY bookings DESC
  `),
};

// ========== VISIT OPERATIONS ==========

export const visitsDB = {
  getAll: () => query(`
    SELECT v.*, l.name as lead_name, l.phone as lead_phone,
           a.name as agent_name
    FROM visits v
    LEFT JOIN leads l ON v.lead_id = l.id
    LEFT JOIN agents a ON v.assigned_agent_id = a.id
    ORDER BY v.visit_date ASC
  `),

  create: (data) => {
    run(`INSERT INTO visits (lead_id, property, visit_date, visit_time, assigned_agent_id, outcome, notes)
         VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [data.lead_id, data.property, data.visit_date, data.visit_time,
       data.agent_id, data.notes || '']);
    leadsDB.updateStage(data.lead_id, 'Visit Scheduled');
  },

  updateOutcome: (id, outcome) => {
    run(`UPDATE visits SET outcome = ? WHERE id = ?`, [outcome, id]);
    const visit = getOne('SELECT * FROM visits WHERE id = ?', [id]);
    if (outcome === 'booked') leadsDB.updateStage(visit.lead_id, 'Booked');
    else if (outcome === 'not_interested') leadsDB.updateStage(visit.lead_id, 'Lost');
    else leadsDB.updateStage(visit.lead_id, 'Visit Completed');
  },
};

// ========== ACTIVITY OPERATIONS ==========

export const activitiesDB = {
  getByLead: (leadId) => query(`
    SELECT ac.*, ag.name as agent_name
    FROM activities ac
    LEFT JOIN agents ag ON ac.agent_id = ag.id
    WHERE ac.lead_id = ?
    ORDER BY ac.created_at DESC
  `, [leadId]),

  add: (leadId, agentId, type, description) => {
    run(`INSERT INTO activities (lead_id, agent_id, type, description) VALUES (?, ?, ?, ?)`,
      [leadId, agentId, type, description]);
    run(`UPDATE leads SET last_activity = datetime('now') WHERE id = ?`, [leadId]);
  },
};

// ========== REMINDER OPERATIONS ==========

export const remindersDB = {
  getPending: () => query(`
    SELECT r.*, l.name as lead_name, l.phone as lead_phone, l.stage as lead_stage,
           a.name as agent_name
    FROM reminders r
    LEFT JOIN leads l ON r.lead_id = l.id
    LEFT JOIN agents a ON r.agent_id = a.id
    WHERE r.done = 0
    ORDER BY r.due_at ASC
  `),

  markDone: (id) => run('UPDATE reminders SET done = 1 WHERE id = ?', [id]),
};

// ========== DASHBOARD STATS ==========

export const statsDB = {
  getSummary: () => ({
    total: getOne('SELECT COUNT(*) as c FROM leads')?.c || 0,
    new_today: getOne(`SELECT COUNT(*) as c FROM leads WHERE date(created_at) = date('now')`)?.c || 0,
    visits_scheduled: getOne(`SELECT COUNT(*) as c FROM visits WHERE outcome = 'pending'`)?.c || 0,
    bookings: getOne(`SELECT COUNT(*) as c FROM leads WHERE stage = 'Booked'`)?.c || 0,
    lost: getOne(`SELECT COUNT(*) as c FROM leads WHERE stage = 'Lost'`)?.c || 0,
    overdue: getOne(`SELECT COUNT(*) as c FROM leads WHERE CAST((julianday('now') - julianday(last_activity)) AS INTEGER) >= 1 AND stage NOT IN ('Booked','Lost')`)?.c || 0,
  }),
};
