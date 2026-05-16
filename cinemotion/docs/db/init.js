// MongoDB initialization script
// Run automatically via docker-entrypoint-initdb.d/

db = db.getSiblingDB('cinemotion');

// ── Collections ─────────────────────────────────────────────────────────────

// Users
db.createCollection('users');
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ apiKey: 1 }, { sparse: true });
db.users.createIndex({ createdAt: -1 });

// Jobs
db.createCollection('jobs');
db.jobs.createIndex({ userId: 1, status: 1 });
db.jobs.createIndex({ createdAt: -1 });
db.jobs.createIndex({ status: 1, createdAt: -1 });

// Projects
db.createCollection('projects');
db.projects.createIndex({ userId: 1 });
db.projects.createIndex({ updatedAt: -1 });

// Usage analytics
db.createCollection('analytics');
db.analytics.createIndex({ userId: 1 });
db.analytics.createIndex({ event: 1, createdAt: -1 });
db.analytics.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL

// ── Seed admin user ──────────────────────────────────────────────────────────
// Password: Admin123! (bcrypt hash — change in production!)
db.users.insertOne({
  name: 'Admin',
  email: 'admin@cinemotion.ai',
  password: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK0u',
  plan: 'enterprise',
  credits: 999999,
  isAdmin: true,
  isVerified: true,
  createdAt: new Date(),
  updatedAt: new Date(),
});

print('✅ CineMotion DB initialized');
